import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { aturan_tugas_akhirSelect, aturan_tugas_akhirWhereInput, ruang_kuliahWhereInput } from "../../../../../../generated/prisma/models";
import { DateHelper } from "../../../../common/date";
import { drive, extractGoogleDriveFileId } from "../../../../lib/google-drive";
import { DosenPembimbingTaPayload } from "../../../../../types/dosen_pembimbing_ta";
import { KonsultasiBimbinganTaPayload } from "../../../../../types/konsultasi_bimbingan_ta";
import { LampiranKonsultasiTaPayload } from "../../../../../types/lampiran_konsultasi_ta";
import { LampiranSyaratUjianTaPayload } from "../../../../../types/lampiran_syarat_ujian_ta";
import { TugasAkhirPayload } from "../../../../../types/tugas_akhir";
import { IyaTidak } from "../../../../../types/iya_tidak";
import { GetAllFilter, GetOptionsFormsTahapFilter, GetSyaratTugasAkhir } from "./schema";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { JadwalUjianTaPayload } from "../../../../../types/jadwal_ujian_ta";
import { DosenPengujiTaPayload } from "../../../../../types/dosen_penguji_ta";
import { NilaiDosenPengujiTaPayload } from "../../../../../types/nilai_dosen_penguji_ta";
import { NilaiDosenPembimbingTaPayload } from "../../../../../types/nilai_dosen_pembimbing_ta";
import { NilaiKomponenTaPayload } from "../../../../../types/nilai_komponen_ta";
import { JenisKomposisiNilaiTa } from "../../../../../types/jenis_komposisi_nilai_ta";
import { KrsDetailPayload } from "../../../../../types/krs_detail";

dayjs.locale("id");
dayjs.extend(utc);

export const getAllRepository = async (prisma: PrismaClient, filter: GetAllFilter) => {
   const queries = {
      data: prisma.tugas_akhir.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            id: true,
            riwayat_pendidikan: {
               select: {
                  nim: true,
                  mahasiswa: {
                     select: {
                        nama_mahasiswa: true,
                     },
                  },
                  program_studi: {
                     select: {
                        nama: true,
                        tingkat_pend: {
                           select: {
                              jenjang: true,
                           },
                        },
                     },
                  },
                  periode: {
                     select: {
                        nama: true,
                     },
                  },
               },
            },
            judul: true,
            tahap_aturan_tugas_akhir: {
               select: {
                  tahap_tugas_akhir: {
                     select: {
                        nama: true,
                     },
                  },
                  aturan_tugas_akhir: {
                     select: {
                        jenis_aktivitas_mahasiswa: {
                           select: {
                              nama: true,
                           },
                        },
                     },
                  },
               },
            },
            status: true,
            dosen_pembimbing_ta: {
               orderBy: { pembimbing_ke: "asc" },
               select: {
                  nip: true,
                  nama: true,
                  pembimbing_ke: true,
               },
            },
         },
      }),
      total: prisma.tugas_akhir.count(),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getOptionsFormsRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode: prisma.periode.findMany({
         orderBy: { id_periode: "desc" },
         select: {
            id_periode: true,
            nama: true,
         },
      }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getOptionsFormsTahapRepository = async (prisma: PrismaClient, filter: GetOptionsFormsTahapFilter) => {
   const select = {
      id: true,
      id_periode: true,
      tahap_aturan_tugas_akhir: {
         orderBy: {
            urutan: "asc",
         },
         select: {
            id: true,
            urutan: true,
            tahap_tugas_akhir: {
               select: {
                  id: true,
                  nama: true,
               },
            },
         },
      },
   } satisfies aturan_tugas_akhirSelect;

   // 1. Cari aturan PROGRAM_STUDI
   let aturan = await prisma.aturan_tugas_akhir.findFirst({
      where: {
         level: "PROGRAM_STUDI",
         id_program_studi: filter.id_program_studi,
      },
      orderBy: {
         id_periode: "desc",
      },
      select,
   });

   // 2. Jika tidak ada, cari aturan FAKULTAS
   if (!aturan) {
      aturan = await prisma.aturan_tugas_akhir.findFirst({
         where: {
            level: "FAKULTAS",
            id_fakultas: filter.id_fakultas,
         },
         orderBy: {
            id_periode: "desc",
         },
         select,
      });
   }

   // 3. Jika tidak ada, cari aturan UNIVERSITAS
   if (!aturan) {
      aturan = await prisma.aturan_tugas_akhir.findFirst({
         where: {
            level: "UNIVERSITAS",
         },
         orderBy: {
            id_periode: "desc",
         },
         select,
      });
   }

   return (
      aturan?.tahap_aturan_tugas_akhir.map((item) => ({
         urutan: item.urutan,
         id: item.id,
         nama: item.tahap_tugas_akhir.nama,
      })) ?? []
   );
};

export const createRepository = async (prisma: PrismaClient, payload: TugasAkhirPayload) => {
   return await prisma.tugas_akhir.create({
      data: { ...payload, create_at: DateHelper.now() },
      select: {
         id: true,
      },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: TugasAkhirPayload) => {
   return await prisma.tugas_akhir.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.tugas_akhir.findUnique({
      where: { id },
      select: {
         id: true,
         id_riwayat_pendidikan: true,
         riwayat_pendidikan: {
            select: {
               id_tahun_kurikulum: true,
               nim: true,
               mahasiswa: {
                  select: {
                     nama_mahasiswa: true,
                  },
               },
               id_prodi: true,
               program_studi: {
                  select: {
                     nama: true,
                     tingkat_pend: {
                        select: {
                           jenjang: true,
                        },
                     },
                     id_fakultas: true,
                  },
               },
               status_semester: {
                  take: 1,
                  orderBy: { id_semester: "desc" },
                  select: {
                     total_sks_lulus: true,
                  },
               },
            },
         },
         judul: true,
         judul_en: true,
         topik: true,
         topik_en: true,
         tanggal_pengajuan: true,
         tanggal_mulai: true,
         tanggal_sk: true,
         id_periode_mulai: true,
         periode_mulai: {
            select: {
               nama: true,
            },
         },
         id_tahap_aturan_tugas_akhir: true,
         tahap_aturan_tugas_akhir: {
            select: {
               apakah_ujian: true,
               tahap_tugas_akhir: {
                  select: {
                     nama: true,
                  },
               },
               aturan_tugas_akhir: {
                  select: {
                     id_jenis_aktivitas_mahasiswa: true,
                     jenis_aktivitas_mahasiswa: {
                        select: {
                           nama: true,
                        },
                     },
                  },
               },
            },
         },
         abstrak: true,
         tanggal_selesai: true,
         nomor_sk: true,
         id_periode_selesai: true,
         periode_selesai: {
            select: {
               nama: true,
            },
         },
         status: true,
         link_berkas_tugas_akhir: true,
         nilai_komponen_ta: {
            select: {
               jenis: true,
               rerata: true,
               nilai_total: true,
            },
         },
      },
   });
};

export const createPembimbingRepository = async (prisma: PrismaClient, payload: DosenPembimbingTaPayload) => {
   return await prisma.dosen_pembimbing_ta.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const createBimbinganRepository = async (prisma: PrismaClient, payload: KonsultasiBimbinganTaPayload) => {
   return await prisma.konsultasi_bimbingan_ta.create({
      data: { ...payload, create_at: DateHelper.now() },
      select: {
         id: true,
      },
   });
};

export const updateBimbinganRepository = async (prisma: PrismaClient, id: string, payload: KonsultasiBimbinganTaPayload) => {
   return await prisma.konsultasi_bimbingan_ta.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
      select: {
         id: true,
      },
   });
};

export const getAllPembimbingRepository = async (prisma: PrismaClient, id_tugas_akhir: string) => {
   return await prisma.dosen_pembimbing_ta.findMany({
      where: { id_tugas_akhir },
      select: {
         id: true,
         nip: true,
         nama: true,
         pembimbing_ke: true,
      },
   });
};

export const deletePembimbingRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.dosen_pembimbing_ta.delete({
      where: { id },
   });
};

export const getDetailPembimbingRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.dosen_pembimbing_ta.findUnique({
      where: { id },
      select: {
         id: true,
         nip: true,
         nama: true,
         pembimbing_ke: true,
      },
   });
};

export const getAllBimbinganRepository = async (prisma: PrismaClient, id_tugas_akhir: string) => {
   return await prisma.konsultasi_bimbingan_ta.findMany({
      orderBy: { tanggal_bimbingan: "asc" },
      where: { id_tugas_akhir },
      select: {
         id: true,
         dosen_pembimbing_ta: {
            select: {
               nip: true,
               nama: true,
            },
         },
         topik: true,
         tanggal_bimbingan: true,
         disetujui: true,
      },
   });
};

export const getOptionsFormsBimbinganRepository = async (prisma: PrismaClient, id_tugas_akhir: string) => {
   const queries = {
      dosen_pembimbing_ta: prisma.dosen_pembimbing_ta.findMany({
         orderBy: { pembimbing_ke: "asc" },
         where: { id_tugas_akhir },
         select: {
            id: true,
            nip: true,
            nama: true,
         },
      }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const deleteBimbinganRepository = async (prisma: PrismaClient, id: string) => {
   const isDriveNotFoundError = (error: unknown): boolean =>
      typeof error === "object" &&
      error !== null &&
      "response" in error &&
      (error as { response?: { status?: unknown } }).response?.status === 404;

   const lampiran = await prisma.lampiran_konsultasi_ta.findUnique({
      where: { id_konsultasi_bimbingan_ta: id },
      select: {
         view_link: true,
         download_link: true,
      },
   });

   // Berkas dihapus lebih dulu agar koneksi Google Drive yang gagal tidak menghilangkan
   // referensi lampiran di database. Percobaan ulang tetap aman karena 404 dianggap sukses.
   const fileId = extractGoogleDriveFileId(lampiran?.view_link) ?? extractGoogleDriveFileId(lampiran?.download_link);

   if (fileId) {
      try {
         await drive.files.delete({ fileId, supportsAllDrives: true });
      } catch (error) {
         if (!isDriveNotFoundError(error)) {
            throw error;
         }
      }
   }

   return await prisma.$transaction(async (tx) => {
      await tx.lampiran_konsultasi_ta.deleteMany({
         where: { id_konsultasi_bimbingan_ta: id },
      });

      await tx.konsultasi_bimbingan_ta.delete({
         where: { id },
      });
   });
};

export const uploadFileLampiranBimbinganRepository = async (prisma: PrismaClient, payload: LampiranKonsultasiTaPayload) => {
   return await prisma.lampiran_konsultasi_ta.upsert({
      where: {
         id_konsultasi_bimbingan_ta: payload.id_konsultasi_bimbingan_ta,
      },
      create: { ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
   });
};

export const getDetailBimbinganRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.konsultasi_bimbingan_ta.findUnique({
      where: { id },
      select: {
         id: true,
         id_tugas_akhir: true,
         id_dosen_pembimbing_ta: true,
         dosen_pembimbing_ta: {
            select: {
               nip: true,
               nama: true,
            },
         },
         topik: true,
         tanggal_bimbingan: true,
         disetujui: true,
         deskripsi: true,
         link_pendukung: true,
         lampiran_konsultasi_ta: {
            select: {
               file_name: true,
               view_link: true,
               download_link: true,
            },
         },
      },
   });
};

export const getSyaratTugasAkhirRepository = async (prisma: PrismaClient, filter: GetSyaratTugasAkhir) => {
   const where: aturan_tugas_akhirWhereInput = {
      id_jenis_aktivitas_mahasiswa: filter.id_jenis_aktivitas_mahasiswa,
   };

   const selectAturanTugasAkhir: aturan_tugas_akhirSelect = {
      id: true,
      level: true,
      tahap_aturan_tugas_akhir: {
         orderBy: { urutan: "asc" as const },
         where: {
            syarat_tugas_akhir: {
               some: {
                  aktif: "IYA" as const,
               },
            },
         },
         select: {
            id: true,
            apakah_ujian: true,
            tahap_tugas_akhir: {
               select: {
                  id: true,
                  nama: true,
               },
            },
            syarat_tugas_akhir: {
               where: {
                  aktif: "IYA" as const,
               },
               select: {
                  id: true,
                  keterangan: true,
                  upload_berkas: true,
                  jumlah_dokumen: true,
                  referensi_tugas_akhir: {
                     select: {
                        nama: true,
                     },
                  },
               },
            },
         },
      },
   };

   // Prioritas 1: Program Studi
   if (filter.id_program_studi) {
      const aturanProgramStudi = await prisma.aturan_tugas_akhir.findFirst({
         where: {
            ...where,
            level: "PROGRAM_STUDI",
            id_program_studi: filter.id_program_studi,
         },
         orderBy: {
            id_periode: "desc",
         },
         select: selectAturanTugasAkhir,
      });

      if (aturanProgramStudi) {
         return aturanProgramStudi;
      }
   }

   // Prioritas 2: Fakultas
   if (filter.id_fakultas) {
      const aturanFakultas = await prisma.aturan_tugas_akhir.findFirst({
         where: {
            ...where,
            level: "FAKULTAS",
            id_fakultas: filter.id_fakultas,
         },
         orderBy: {
            id_periode: "desc",
         },
         select: selectAturanTugasAkhir,
      });

      if (aturanFakultas) {
         return aturanFakultas;
      }
   }

   // Prioritas 3: Universitas
   return await prisma.aturan_tugas_akhir.findFirst({
      where: {
         ...where,
         level: "UNIVERSITAS",
      },
      orderBy: {
         id_periode: "desc",
      },
      select: selectAturanTugasAkhir,
   });
};

export const getSyaratTugasAkhirByIdRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.syarat_tugas_akhir.findUnique({
      where: { id },
      select: {
         id: true,
         id_tahap_aturan_tugas_akhir: true,
         upload_berkas: true,
      },
   });
};

export const upsertLampiranSyaratUjianRepository = async (prisma: PrismaClient, payload: LampiranSyaratUjianTaPayload) => {
   return await prisma.lampiran_syarat_ujian_ta.upsert({
      where: {
         id_tugas_akhir_id_syarat_tugas_akhir: {
            id_tugas_akhir: payload.id_tugas_akhir,
            id_syarat_tugas_akhir: payload.id_syarat_tugas_akhir,
         },
      },
      create: { ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
   });
};

export const getLampiranUploadSyaratTugasAkhirRepository = async (prisma: PrismaClient, id_tugas_akhir: string) => {
   return await prisma.lampiran_syarat_ujian_ta.findMany({
      where: { id_tugas_akhir },
      select: {
         id: true,
         id_syarat_tugas_akhir: true,
         tanggal_validasi: true,
         is_valid: true,
         file_name: true,
         view_link: true,
         download_link: true,
      },
   });
};

export const getLampiranSyaratUjianRepository = async (prisma: PrismaClient, id_tugas_akhir: string, id_syarat_tugas_akhir: string) => {
   return await prisma.lampiran_syarat_ujian_ta.findFirst({
      where: {
         id_tugas_akhir,
         id_syarat_tugas_akhir,
      },
      select: {
         file_name: true,
         view_link: true,
         download_link: true,
      },
   });
};

export const updateLampiranSyaratUjianRepository = async (
   prisma: PrismaClient,
   id_tugas_akhir: string,
   id_syarat_tugas_akhir: string,
   is_valid: IyaTidak,
   user_modified?: string,
) => {
   return await prisma.lampiran_syarat_ujian_ta.updateMany({
      where: {
         id_tugas_akhir,
         id_syarat_tugas_akhir,
      },
      data: {
         is_valid,
         user_modified,
         update_at: DateHelper.now(),
         tanggal_validasi: DateHelper.now(),
      },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.tugas_akhir.delete({
      where: { id },
   });
};

export const getOptionsFormsJadwalUjianRepository = async (prisma: PrismaClient) => {
   const queries = {
      slot_waktu: prisma.slot_waktu
         .findMany({
            orderBy: { id: "asc" },
            select: {
               id: true,
               waktu: true,
            },
         })
         .then((item) =>
            item.map((row) => ({
               ...row,
               waktu: dayjs.utc(row.waktu).format("HH:mm"),
            })),
         ),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const cariRuanganJadwalUjianRepository = async (prisma: PrismaClient, keyword: string) => {
   const whereOR: ruang_kuliahWhereInput[] = [
      {
         kode: {
            contains: keyword,
            mode: "insensitive",
         },
      },
      {
         nama: {
            contains: keyword,
            mode: "insensitive",
         },
      },
      {
         keterangan: {
            contains: keyword,
            mode: "insensitive",
         },
      },
   ];

   const where: ruang_kuliahWhereInput = {
      ...(keyword && {
         OR: whereOR,
      }),
   };

   return await prisma.ruang_kuliah.findMany({
      take: 25,
      where,
      select: {
         id: true,
         kode: true,
         nama: true,
         keterangan: true,
      },
   });
};

export const createJadwalUjianRepository = async (prisma: PrismaClient, payload: JadwalUjianTaPayload) => {
   return await prisma.jadwal_ujian_ta.create({
      data: { ...payload, create_at: DateHelper.now() },
      select: { id: true },
   });
};

export const updateJadwalUjianRepository = async (prisma: PrismaClient, id: number, payload: JadwalUjianTaPayload) => {
   return await prisma.jadwal_ujian_ta.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
      select: { id: true },
   });
};

export const getExistDosenPengujiRepository = async (
   prisma: PrismaClient,
   filter: { id_tugas_akhir: string; id_jadwal_ujian_ta: number },
) => {
   return await prisma.dosen_penguji_ta.findMany({
      where: {
         id_tugas_akhir: filter.id_tugas_akhir,
         id_jadwal_ujian_ta: filter.id_jadwal_ujian_ta,
      },
      select: {
         id: true,
         nip: true,
      },
   });
};

export const deleteDosenPengujiRepository = async (
   prisma: PrismaClient,
   filter: {
      id_tugas_akhir: string;
      id_jadwal_ujian_ta: number;
      nip: string[];
   },
) => {
   return await prisma.dosen_penguji_ta.deleteMany({
      where: {
         id_tugas_akhir: filter.id_tugas_akhir,
         id_jadwal_ujian_ta: filter.id_jadwal_ujian_ta,
         nip: {
            notIn: filter.nip,
         },
      },
   });
};

export const upsertDosenPengujiTugasAkhirRepository = async (prisma: PrismaClient, payload: DosenPengujiTaPayload[]) => {
   return await Promise.all(
      payload.map((item) =>
         prisma.dosen_penguji_ta.upsert({
            where: {
               id_tugas_akhir_id_jadwal_ujian_ta_nip: {
                  id_tugas_akhir: item.id_tugas_akhir,
                  id_jadwal_ujian_ta: item.id_jadwal_ujian_ta,
                  nip: String(item.nip),
               },
            },
            create: { ...item, create_at: DateHelper.now() },
            update: { ...item, update_at: DateHelper.now() },
         }),
      ),
   );
};

export const getAllJadwalUjianRepository = async (prisma: PrismaClient, id_tugas_akhir: string) => {
   return await prisma.jadwal_ujian_ta
      .findMany({
         orderBy: { id: "asc" },
         where: { id_tugas_akhir },
         select: {
            id: true,
            tanggal_ujian: true,
            tahap_aturan_tugas_akhir: {
               select: {
                  tahap_tugas_akhir: {
                     select: {
                        nama: true,
                     },
                  },
               },
            },
            jenis_ruangan: true,
            id_ruang_kuliah: true,
            mengulang: true,
            url_ujian: true,
            jam_mulai: {
               select: {
                  waktu: true,
               },
            },
            jam_selesai: {
               select: {
                  waktu: true,
               },
            },
         },
      })
      .then((items) =>
         items.map((item) => ({
            ...item,
            jam_mulai: {
               waktu: dayjs.utc(item.jam_mulai?.waktu).format("HH:mm"),
            },
            jam_selesai: {
               waktu: dayjs.utc(item.jam_selesai?.waktu).format("HH:mm"),
            },
         })),
      );
};

export const deleteJadwalUjianRepository = async (prisma: PrismaClient, id: number) => {
   await prisma.$transaction(async (tx) => {
      await tx.dosen_penguji_ta.deleteMany({
         where: { id_jadwal_ujian_ta: id },
      });

      await tx.jadwal_ujian_ta.delete({
         where: { id },
      });
   });
};

export const getJadwalExistRepository = async (
   prisma: PrismaClient,
   idRuangKuliah: string,
   tanggalUjian: Date,
   waktuSelesai: string,
   waktuMulai: string,
   id_jadwal_ujian_ta?: number,
) => {
   // id slot_waktu berupa uuid sehingga urutannya tidak mengikuti jam: tumpang tindih dibandingkan lewat kolom waktu.
   const [slotMulai, slotSelesai] = await Promise.all([
      prisma.slot_waktu.findUniqueOrThrow({ where: { id: waktuMulai }, select: { waktu: true } }),
      prisma.slot_waktu.findUniqueOrThrow({ where: { id: waktuSelesai }, select: { waktu: true } }),
   ]);

   const [bentrokUjianTa, bentrokKelas] = await Promise.all([
      prisma.jadwal_ujian_ta.findMany({
         where: {
            id_ruang_kuliah: idRuangKuliah,
            tanggal_ujian: tanggalUjian,
            jam_mulai: { waktu: { lt: slotSelesai.waktu } },
            jam_selesai: { waktu: { gt: slotMulai.waktu } },
            ...(id_jadwal_ujian_ta && {
               id: {
                  not: id_jadwal_ujian_ta,
               },
            }),
         },
         select: {
            id: true,
            tanggal_ujian: true,
            waktu_mulai: true,
            waktu_selesai: true,
            jam_mulai: { select: { waktu: true } },
            jam_selesai: { select: { waktu: true } },
            tugas_akhir: {
               select: {
                  id: true,
                  riwayat_pendidikan: {
                     select: {
                        nim: true,
                        mahasiswa: { select: { nama_mahasiswa: true } },
                     },
                  },
                  judul: true,
               },
            },
         },
         take: 1,
      }),
      prisma.kelas_kuliah_jadwal.findMany({
         where: {
            id_ruang_kuliah: idRuangKuliah,
            tanggal: tanggalUjian,
            jam_mulai: { waktu: { lt: slotSelesai.waktu } },
            jam_selesai: { waktu: { gt: slotMulai.waktu } },
         },
         select: {
            id: true,
            tanggal: true,
            sesi: true,
            id_jam_mulai: true,
            id_jam_selesai: true,
            jam_mulai: { select: { waktu: true } },
            jam_selesai: { select: { waktu: true } },
            kelas_kuliah: {
               select: {
                  nama: true,
                  matakuliah: {
                     select: {
                        kode: true,
                        nama: true,
                     },
                  },
                  program_studi: { select: { nama: true } },
               },
            },
         },
         take: 1,
      }),
   ]);

   return { bentrokUjianTa, bentrokKelas };
};

export const getDetailJadwalUjianRepository = async (prisma: PrismaClient, id: number) => {
   return await prisma.jadwal_ujian_ta
      .findUnique({
         where: { id },
         select: {
            id: true,
            id_tugas_akhir: true,
            tanggal_ujian: true,
            id_tahap_aturan_tugas_akhir: true,
            tahap_aturan_tugas_akhir: {
               select: {
                  tahap_tugas_akhir: {
                     select: {
                        nama: true,
                     },
                  },
               },
            },
            jenis_ruangan: true,
            id_ruang_kuliah: true,
            ruang_kuliah: {
               select: {
                  kode: true,
                  nama: true,
                  keterangan: true,
               },
            },
            mengulang: true,
            url_ujian: true,
            waktu_mulai: true,
            jam_mulai: {
               select: {
                  waktu: true,
               },
            },
            waktu_selesai: true,
            jam_selesai: {
               select: {
                  waktu: true,
               },
            },
            dosen_penguji_ta: {
               select: {
                  id: true,
                  penguji_ke: true,
                  nip: true,
                  nama: true,
               },
            },
         },
      })
      .then((item) => ({
         ...item,
         jam_mulai: {
            waktu: dayjs.utc(item?.jam_mulai?.waktu).format("HH:mm"),
         },
         jam_selesai: {
            waktu: dayjs.utc(item?.jam_selesai?.waktu).format("HH:mm"),
         },
      }));
};

export const deletePengujiJadwalUjianRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.dosen_penguji_ta.delete({
      where: { id },
   });
};

export const getNilaiAkhirRepository = async (prisma: PrismaClient, id_tugas_akhir: string) => {
   return await prisma.tugas_akhir.findUnique({
      where: { id: id_tugas_akhir },
      select: {
         aturan_tugas_akhir: {
            select: {
               komposisi_nilai_tugas_akhir: {
                  select: {
                     id: true,
                     jenis: true,
                     persentase: true,
                     unsur_nilai_tugas_akhir: {
                        select: {
                           id: true,
                           nama: true,
                        },
                     },
                  },
               },
               komponen_komposisi_nilai_ta: {
                  select: {
                     jenis: true,
                     persentase: true,
                  },
               },
            },
         },
         dosen_penguji_ta: {
            select: {
               id: true,
               nip: true,
               nama: true,
               nilai_dosen_penguji_ta: {
                  select: {
                     id_komposisi_nilai_tugas_akhir: true,
                     nilai: true,
                  },
               },
            },
         },
         dosen_pembimbing_ta: {
            select: {
               id: true,
               nip: true,
               nama: true,
               nilai_dosen_pembimbing_ta: {
                  select: {
                     id_komposisi_nilai_tugas_akhir: true,
                     nilai: true,
                  },
               },
            },
         },
         nilai_komponen_ta: {
            select: {
               jenis: true,
               rerata: true,
               nilai_total: true,
            },
         },
      },
   });
};

export const upsertNilaiDosenPengujiRepository = async (prisma: PrismaClient, payload: NilaiDosenPengujiTaPayload[]) => {
   return await Promise.all(
      payload.map((item) =>
         prisma.nilai_dosen_penguji_ta.upsert({
            where: {
               id_dosen_penguji_ta_id_komposisi_nilai_tugas_akhir: {
                  id_dosen_penguji_ta: item.id_dosen_penguji_ta,
                  id_komposisi_nilai_tugas_akhir: item.id_komposisi_nilai_tugas_akhir,
               },
            },
            create: { ...item, create_at: DateHelper.now() },
            update: { ...item, update_at: DateHelper.now() },
         }),
      ),
   );
};

export const upsertNilaiDosenPembimbingRepository = async (prisma: PrismaClient, payload: NilaiDosenPembimbingTaPayload[]) => {
   return await Promise.all(
      payload.map((item) =>
         prisma.nilai_dosen_pembimbing_ta.upsert({
            where: {
               id_dosen_pembimbing_ta_id_komposisi_nilai_tugas_akhir: {
                  id_dosen_pembimbing_ta: item.id_dosen_pembimbing_ta,
                  id_komposisi_nilai_tugas_akhir: item.id_komposisi_nilai_tugas_akhir,
               },
            },
            create: { ...item, create_at: DateHelper.now() },
            update: { ...item, update_at: DateHelper.now() },
         }),
      ),
   );
};

export const upsertNilaiKomponenRepository = async (prisma: PrismaClient, payload: NilaiKomponenTaPayload[]) => {
   return await Promise.all(
      payload.map((item) =>
         prisma.nilai_komponen_ta.upsert({
            where: {
               id_tugas_akhir_jenis: {
                  id_tugas_akhir: item.id_tugas_akhir,
                  jenis: item.jenis as JenisKomposisiNilaiTa,
               },
            },
            create: { ...item, create_at: DateHelper.now() },
            update: { ...item, update_at: DateHelper.now() },
         }),
      ),
   );
};

export const updateNilaiAkhirTugasAkhirRepository = async (prisma: PrismaClient, id: string, nilai_akhir: number) => {
   return await prisma.tugas_akhir.update({
      where: { id },
      data: { nilai_akhir },
   });
};

export const getAturanTugasAkhirRepository = async (prisma: PrismaClient, id: string) => {
   const riwayatPendidikan = await prisma.riwayat_pendidikan.findUnique({
      where: {
         id,
      },
      select: {
         id_prodi: true,
         program_studi: {
            select: {
               id_fakultas: true,
               informasi_akademik_program_studi: {
                  select: {
                     id_jenis_aktivitas_mahasiswa: true,
                  },
               },
            },
         },
      },
   });

   const [aturanProdi, aturanFakultas, aturanUniversitas] = await Promise.all([
      prisma.aturan_tugas_akhir.findFirst({
         orderBy: { id_periode: "desc" },
         where: {
            id_jenis_aktivitas_mahasiswa: Number(
               riwayatPendidikan?.program_studi?.informasi_akademik_program_studi?.id_jenis_aktivitas_mahasiswa,
            ),
            id_program_studi: riwayatPendidikan?.id_prodi,
         },
         select: {
            id: true,
         },
      }),
      prisma.aturan_tugas_akhir.findFirst({
         orderBy: { id_periode: "desc" },
         where: {
            id_jenis_aktivitas_mahasiswa: Number(
               riwayatPendidikan?.program_studi?.informasi_akademik_program_studi?.id_jenis_aktivitas_mahasiswa,
            ),
            id_fakultas: riwayatPendidikan?.program_studi?.id_fakultas,
         },
         select: {
            id: true,
         },
      }),
      prisma.aturan_tugas_akhir.findFirst({
         orderBy: { id_periode: "desc" },
         where: {
            id_jenis_aktivitas_mahasiswa: Number(
               riwayatPendidikan?.program_studi?.informasi_akademik_program_studi?.id_jenis_aktivitas_mahasiswa,
            ),
            level: "UNIVERSITAS",
         },
         select: {
            id: true,
         },
      }),
   ]);

   let id_aturan_tugas_akhir: string | null = null;

   if (aturanProdi) {
      id_aturan_tugas_akhir = aturanProdi.id;
   } else if (aturanFakultas) {
      id_aturan_tugas_akhir = aturanFakultas.id;
   } else if (aturanUniversitas) {
      id_aturan_tugas_akhir = aturanUniversitas.id;
   }

   return id_aturan_tugas_akhir;
};

export const getKRSNilaiAkhirRepository = async (
   prisma: PrismaClient,
   filter: { id_jenis_aktivitas_mahasiswa: number; id_riwayat_pendidikan: string; id_tahun_kurikulum: string; id_program_studi: string },
) => {
   const periode = await prisma.periode.findFirst({
      where: { status: "AKTIF" },
      select: {
         id_periode: true,
      },
   });

   const [krs_detail, tahun_kurikulum] = await Promise.all([
      prisma.krs_detail.findFirst({
         where: {
            krs: {
               id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
               id_periode: Number(periode?.id_periode),
            },
            kelas_kuliah: {
               matakuliah: {
                  mapping_jenis_matakuliah: {
                     id_jenis_aktivitas_mahasiswa: filter.id_jenis_aktivitas_mahasiswa,
                  },
               },
            },
         },
         select: {
            id: true,
            krs: {
               select: {
                  periode: {
                     select: {
                        nama: true,
                     },
                  },
               },
            },
            kelas_kuliah: {
               select: {
                  matakuliah: {
                     select: {
                        kode: true,
                        nama: true,
                        sks: true,
                     },
                  },
               },
            },
         },
      }),
      prisma.tahun_kurikulum.findUnique({
         where: { id: filter.id_tahun_kurikulum },
         select: {
            kurikulum_prodi: {
               where: {
                  id_program_studi: filter.id_program_studi,
               },
               select: {
                  skala_nilai_kurikulum: {
                     select: {
                        nilai_atas: true,
                        nilai_bawah: true,
                        bobot: true,
                        is_default: true,
                        skala_nilai: {
                           select: {
                              grade: true,
                           },
                        },
                     },
                  },
               },
            },
         },
      }),
   ]);

   return krs_detail ? { ...krs_detail, tahun_kurikulum } : null;
};

export const getKRSNilaiAkhirFinalRepository = async (
   prisma: PrismaClient,
   filter: { id_jenis_aktivitas_mahasiswa: number; id_riwayat_pendidikan: string; id_tahun_kurikulum: string; id_program_studi: string },
) => {
   const periode = await prisma.periode.findFirst({
      where: { status: "AKTIF" },
      select: {
         id_periode: true,
      },
   });

   return await prisma.krs_detail.findFirst({
      where: {
         krs: {
            id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
            id_periode: Number(periode?.id_periode),
         },
         kelas_kuliah: {
            matakuliah: {
               mapping_jenis_matakuliah: {
                  id_jenis_aktivitas_mahasiswa: filter.id_jenis_aktivitas_mahasiswa,
               },
            },
         },
      },
      select: {
         id: true,
         krs: {
            select: {
               periode: {
                  select: {
                     nama: true,
                  },
               },
            },
         },
         kelas_kuliah: {
            select: {
               matakuliah: {
                  select: {
                     kode: true,
                     nama: true,
                     sks: true,
                  },
               },
            },
         },
         nilai_angka: true,
         nilai_huruf: true,
         is_lulus: true,
      },
   });
};

export const updateKRSDetailMahasiswaRepository = async (prisma: PrismaClient, id: string, payload: Partial<KrsDetailPayload>) => {
   return await prisma.krs_detail.update({
      where: { id },
      data: {
         ...payload,
         nilai_detail: {} as Prisma.InputJsonValue,
         update_at: DateHelper.now(),
      },
   });
};
