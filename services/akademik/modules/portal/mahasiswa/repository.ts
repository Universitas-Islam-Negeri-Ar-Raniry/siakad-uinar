import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { saringProdi } from "../../../middleware/akses-operator";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { DateHelper, formatJam, formatTanggal } from "../../../common/date";
import { AyahPayload } from "../../../../types/ayah";
import { IbuPayload } from "../../../../types/ibu";
import { WaliPayload } from "../../../../types/wali";
import { KrsPayload } from "../../../../types/krs";
import { KrsDetailPayload } from "../../../../types/krs_detail";
import { MahasiswaPayload } from "../../../../types/mahasiswa";
import { RiwayatPendidikanPayload } from "../../../../types/riwayat_pendidikan";
import { StatusSemesterPayload } from "../../../../types/status_semester";
import { getGenapGanjil, requireUniqueKey } from "../../../common/helper";
import { IyaTidak } from "../../../../types/iya_tidak";

dayjs.extend(utc);

interface FilterPengisianKRS {
   id_riwayat_pendidikan: string;
   id_program_studi: string;
   id_tahun_kurikulum: string;
   id_periode: number;
   id_sistem_kuliah: string;
}

export const getAllRepository = async (
   prisma: PrismaClient,
   take: number,
   skip: number,
   params: {
      search?: string;
      id_program_studi?: string;
      angkatan?: number;
      status_mahasiswa?: string;
      id_fakultas?: string;
      cakupan?: string[];
   },
) => {
   const [statusMahasiswa, jenisKeluar] = await Promise.all([
      prisma.status_mahasiswa.findMany({
         select: {
            id: true,
         },
      }),
      prisma.jenis_keluar.findMany({
         select: {
            id: true,
         },
      }),
   ]);

   const mappingStatusMahasiswa = statusMahasiswa.map((item) => item.id);
   const mappingJenisKeluar = jenisKeluar.map((item) => item.id);

   const where: Prisma.riwayat_pendidikanWhereInput = {
      AND: [saringProdi(params.cakupan)],
      ...(params.angkatan &&
         params.angkatan > 0 && {
            angkatan: params.angkatan,
         }),
      ...(params.id_program_studi && {
         id_prodi: params.id_program_studi,
      }),
      ...(params.search && {
         OR: [
            {
               nim: {
                  contains: params.search.trim(),
                  mode: "insensitive",
               },
            },
            {
               mahasiswa: {
                  nama_mahasiswa: {
                     contains: params.search.trim(),
                     mode: "insensitive",
                  },
               },
            },
         ],
      }),
      ...(params.status_mahasiswa &&
         mappingStatusMahasiswa.includes(params.status_mahasiswa) && {
            id_status_mahasiswa: params.status_mahasiswa,
            lulus_do: null,
         }),
      ...(params.status_mahasiswa &&
         mappingJenisKeluar.includes(params.status_mahasiswa) && {
            lulus_do: {
               id_jenis_keluar: params.status_mahasiswa,
            },
         }),
      ...(params.id_fakultas &&
         params.id_fakultas && {
            program_studi: {
               id_fakultas: params.id_fakultas,
            },
         }),
   };

   const queries = {
      data: prisma.riwayat_pendidikan.findMany({
         take,
         skip: take * skip,
         orderBy: [{ id_periode_masuk: "desc" }, { nim: "desc" }],
         where,
         select: {
            id: true,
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
            id_periode_masuk: true,
            status_semester: {
               orderBy: {
                  semester: "desc",
               },
               take: 1,
               select: {
                  semester: true,
               },
            },
            status_mahasiswa: {
               select: {
                  nama: true,
               },
            },
            lulus_do: {
               select: {
                  jenis_keluar: {
                     select: {
                        nama: true,
                     },
                  },
               },
            },
         },
      }),
      total: prisma.riwayat_pendidikan.count({
         where,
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

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const [
      agama,
      negara,
      jenis_tinggal,
      alat_transportasi,
      pekerjaan,
      penghasilan,
      jenjang_pend,
      kebutuhan_khusus,
      jalur_pendaftaran,
      periode,
      program_studi,
      pembiayaan,
      tahun_kurikulum,
      sistem_kuliah,
   ] = await prisma.$transaction([
      prisma.agama.findMany({ orderBy: { id: "asc" } }),
      prisma.negara.findMany({ orderBy: { nama: "asc" } }),
      prisma.jenis_tinggal.findMany({ orderBy: { id: "asc" } }),
      prisma.alat_transportasi.findMany({ orderBy: { nama: "asc" } }),
      prisma.pekerjaan.findMany({ orderBy: { id: "asc" } }),
      prisma.penghasilan.findMany({ orderBy: { id: "asc" } }),
      prisma.jenjang_pend.findMany({ orderBy: { id: "asc" } }),
      prisma.kebutuhan_khusus.findMany({
         orderBy: { id: "asc" },
         where: {
            id: {
               in: [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768],
            },
         },
      }),
      prisma.jalur_pendaftaran.findMany({
         select: {
            id: true,
            nama: true,
            jalur_masuk: { select: { nama: true } },
            jenis_pendaftaran: { select: { nama: true } },
         },
         orderBy: { nama: "asc" },
      }),
      prisma.periode.findMany({
         select: { id_periode: true, nama: true },
         orderBy: { id_periode: "desc" },
      }),
      prisma.program_studi.findMany({
         select: {
            id: true,
            nama: true,
            tingkat_pend: { select: { jenjang: true } },
         },
         orderBy: [{ nama: "asc" }, { tingkat_pend: { jenjang: "asc" } }],
      }),
      prisma.pembiayaan.findMany({ orderBy: { id: "asc" } }),
      prisma.tahun_kurikulum.findMany({
         select: { id: true, tahun: true },
         orderBy: { tahun: "desc" },
      }),
      prisma.sistem_kuliah.findMany({
         select: { id: true, nama: true },
         orderBy: { id: "asc" },
      }),
   ]);

   return {
      agama,
      negara,
      jenis_tinggal,
      alat_transportasi,
      pekerjaan,
      penghasilan,
      jenjang_pend,
      kebutuhan_khusus,
      jalur_pendaftaran,
      periode,
      program_studi,
      pembiayaan,
      tahun_kurikulum,
      sistem_kuliah,
   };
};

export const getDetailRepository = async (
   prisma: PrismaClient,
   filter: {
      id_riwayat_pendidikan: string;
      id_periode: number;
   },
) => {
   return await prisma.riwayat_pendidikan.findUnique({
      where: { id: filter.id_riwayat_pendidikan },
      select: {
         id: true,
         id_mahasiswa: true,
         mahasiswa: {
            select: {
               id: true,
               nama_mahasiswa: true,
               jenis_kelamin: true,
               tempat_lahir: true,
               tanggal_lahir: true,
               id_agama: true,
               agama: { select: { nama: true } },
               nik: true,
               nisn: true,
               npwp: true,
               id_negara: true,
               negara: { select: { nama: true } },
               jalan: true,
               dusun: true,
               rt: true,
               rw: true,
               kelurahan: true,
               kode_pos: true,
               id_wilayah: true,
               wilayah: {
                  select: {
                     nama: true,
                     wilayah: {
                        select: {
                           nama: true,
                           wilayah: { select: { nama: true } },
                        },
                     },
                  },
               },
               id_jenis_tinggal: true,
               id_alat_transportasi: true,
               alat_transportasi: { select: { nama: true } },
               telepon: true,
               handphone: true,
               email: true,
               penerima_kps: true,
               nomor_kps: true,
               id_kebutuhan_khusus: true,
               email_campus: true,
               id_suku: true,
               suku: { select: { nama: true } },
               berat_badan: true,
               tinggi_badan: true,
               golongan_darah: true,
               nomor_kk: true,
               id_jas_almamater: true,
               jas_almamater: { select: { nama: true } },
               ayah: {
                  select: {
                     nik: true,
                     nama: true,
                     tanggal_lahir: true,
                     id_pendidikan: true,
                     jenjang_pend: { select: { nama: true } },
                     id_pekerjaan: true,
                     pekerjaan: { select: { nama: true } },
                     id_penghasilan: true,
                     penghasilan: { select: { nama: true } },
                     id_kebutuhan_khusus: true,
                     kebutuhan_khusus: { select: { nama: true } },
                  },
               },
               ibu: {
                  select: {
                     nik: true,
                     nama: true,
                     tanggal_lahir: true,
                     id_pendidikan: true,
                     jenjang_pend: { select: { nama: true } },
                     id_pekerjaan: true,
                     pekerjaan: { select: { nama: true } },
                     id_penghasilan: true,
                     penghasilan: { select: { nama: true } },
                     id_kebutuhan_khusus: true,
                     kebutuhan_khusus: { select: { nama: true } },
                  },
               },
               wali: {
                  select: {
                     nama: true,
                     tanggal_lahir: true,
                     id_pendidikan: true,
                     jenjang_pend: { select: { nama: true } },
                     id_pekerjaan: true,
                     pekerjaan: { select: { nama: true } },
                     id_penghasilan: true,
                     penghasilan: { select: { nama: true } },
                  },
               },
            },
         },
         nim: true,
         id_jalur_pendaftaran: true,
         jalur_pendaftaran: {
            select: {
               nama: true,
               jalur_masuk: {
                  select: { nama: true },
               },
               jenis_pendaftaran: {
                  select: { nama: true },
               },
            },
         },
         id_periode_masuk: true,
         periode: {
            select: { nama: true },
         },
         tanggal_daftar: true,
         id_perguruan_tinggi: true,
         id_prodi: true,
         program_studi: {
            select: {
               nama: true,
               tingkat_pend: {
                  select: { jenjang: true },
               },
            },
         },
         id_bidang_minat: true,
         sks_diakui: true,
         id_perguruan_tinggi_asal: true,
         id_prodi_asal: true,
         id_pembiayaan: true,
         pembiayaan: {
            select: {
               nama: true,
            },
         },
         biaya_masuk: true,
         id_tahun_kurikulum: true,
         tahun_kurikulum: {
            select: { tahun: true },
         },
         id_sistem_kuliah: true,
         sistem_kuliah: {
            select: { nama: true },
         },
         create_at: true,
         update_at: true,
         user_modified: true,
         id_jenis_pendaftaran: true,
         id_jalur_masuk: true,
         id_registrasi_mahasiswa: true,
         id_status_mahasiswa: true,
         status_mahasiswa: {
            select: {
               nama: true,
            },
         },
         id_jenis_keluar: true,
         jenis_keluar: {
            select: {
               nama: true,
            },
         },
         angkatan: true,
         pembimbing_akademik: {
            where: {
               periode_bimbingan: {
                  id_periode: filter.id_periode,
               },
            },
            select: {
               periode_bimbingan: {
                  select: {
                     dosen_pembimbing: {
                        select: {
                           nip: true,
                           nama: true,
                        },
                     },
                  },
               },
            },
         },
         status_semester: {
            take: 1,
            orderBy: { id_semester: "desc" },
            select: {
               semester: true,
            },
         },
      },
   });
};

export const checkDuplicateNIKMahasiswa = async (prisma: PrismaClient, nik: string, id_mahasiswa: string | null) => {
   return await prisma.mahasiswa.count({
      where: {
         nik,
         ...(id_mahasiswa && {
            id: { not: id_mahasiswa },
         }),
      },
   });
};

export const checkDuplicateEmailMahasiswa = async (prisma: PrismaClient, email: string, id_mahasiswa?: string) => {
   if (id_mahasiswa) {
      return await prisma.mahasiswa.count({
         where: {
            email: {
               equals: email,
               mode: "insensitive",
            },
            id: {
               not: id_mahasiswa,
            },
         },
      });
   } else {
      return await prisma.mahasiswa.count({
         where: {
            email: {
               equals: email,
               mode: "insensitive",
            },
         },
      });
   }
};

export const checkDuplicateNISNMahasiswa = async (prisma: PrismaClient, nisn: string, id_mahasiswa?: string) => {
   if (id_mahasiswa) {
      return await prisma.mahasiswa.count({
         where: {
            nisn: {
               equals: nisn,
               mode: "insensitive",
            },
            id: {
               not: id_mahasiswa,
            },
         },
      });
   } else {
      return await prisma.mahasiswa.count({
         where: {
            nisn: {
               equals: nisn,
               mode: "insensitive",
            },
         },
      });
   }
};

export const checkDuplicateNPWPMahasiswa = async (prisma: PrismaClient, npwp: string, id_mahasiswa?: string) => {
   if (id_mahasiswa) {
      return await prisma.mahasiswa.count({
         where: {
            npwp: {
               equals: npwp,
               mode: "insensitive",
            },
            id: {
               not: id_mahasiswa,
            },
         },
      });
   } else {
      return await prisma.mahasiswa.count({
         where: {
            npwp: {
               equals: npwp,
               mode: "insensitive",
            },
         },
      });
   }
};

export const cariKecamatanRepository = async (prisma: any, query: string) => {
   return prisma.wilayah.findMany({
      take: 5,
      where: {
         id_level_wilayah: 3,
         nama: {
            contains: query,
            mode: "insensitive",
         },
      },
      select: {
         id: true,
         nama: true,
         wilayah: {
            select: {
               nama: true,
               wilayah: {
                  select: {
                     nama: true,
                  },
               },
            },
         },
      },
   });
};

export const updateAyahRepository = async (prisma: PrismaClient, payload: AyahPayload) => {
   return await prisma.ayah.upsert({
      where: { id_mahasiswa: payload.id_mahasiswa },
      create: payload,
      update: payload,
   });
};

export const updateIbuRepository = async (prisma: PrismaClient, payload: IbuPayload) => {
   return await prisma.ibu.upsert({
      where: { id_mahasiswa: payload.id_mahasiswa },
      create: payload,
      update: payload,
   });
};

export const updateWaliRepository = async (prisma: PrismaClient, payload: AyahPayload) => {
   return await prisma.wali.upsert({
      where: { id_mahasiswa: payload.id_mahasiswa },
      create: payload,
      update: payload,
   });
};

export const checkDuplicateNIMRiwayatPendidikan = async (prisma: PrismaClient, nim: string, id_riwayat_pendidikan?: string) => {
   if (id_riwayat_pendidikan) {
      return await prisma.riwayat_pendidikan.count({
         where: {
            id: { not: id_riwayat_pendidikan },
            nim: {
               equals: nim,
               mode: "insensitive",
            },
         },
      });
   } else {
      return await prisma.riwayat_pendidikan.count({
         where: {
            nim: {
               equals: nim,
               mode: "insensitive",
            },
         },
      });
   }
};

export const createRepository = async (prisma: PrismaClient, payload: MahasiswaPayload) => {
   return await prisma.mahasiswa.create({
      data: payload,
      select: {
         id: true,
      },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: MahasiswaPayload) => {
   return await prisma.mahasiswa.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const createRiwayatPendidikanRepository = async (prisma: PrismaClient, payload: RiwayatPendidikanPayload) => {
   return await prisma.riwayat_pendidikan.create({
      data: payload,
   });
};

export const updateRiwayatPendidikanRepository = async (prisma: PrismaClient, id: string, payload: Partial<RiwayatPendidikanPayload>) => {
   return await prisma.riwayat_pendidikan.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const getKurikulumProdiRepository = async (prisma: PrismaClient, id_program_studi: string, id_tahun_kurikulum: string) => {
   return await prisma.kurikulum_prodi.findUnique({
      where: { id_tahun_kurikulum_id_program_studi: { id_tahun_kurikulum, id_program_studi } },
      select: { id: true },
   });
};

export const getOptionsStatusSemesterRepository = async (prisma: PrismaClient) => {
   const queries = {
      periode: prisma.periode.findMany({
         select: { id_periode: true, nama: true },
         orderBy: { id_periode: "desc" },
      }),
      status_mahasiswa: prisma.status_mahasiswa.findMany({
         orderBy: { nama: "asc" },
      }),
      pembiayaan: prisma.pembiayaan.findMany({
         orderBy: { id: "asc" },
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

export const createStatusSemesterRepository = async (prisma: PrismaClient, payload: StatusSemesterPayload) => {
   return await prisma.status_semester.create({
      data: payload,
   });
};

export const updateStatusSemesterRepository = async (prisma: PrismaClient, id: string, payload: StatusSemesterPayload) => {
   return await prisma.status_semester.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const hitungStatusSemesterSebelumnya = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   const items = await prisma.status_semester.findMany({
      where: {
         id_riwayat_pendidikan,
      },
      select: {
         id_semester: true,
      },
   });

   return items.filter((item) => !String(item.id_semester).endsWith("3")).length;
};

export const hitungTotalSKSSemester = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   return await prisma.status_semester.aggregate({
      where: {
         id_riwayat_pendidikan,
      },
      _sum: {
         sks_semester: true,
      },
   });
};

export const getStatusSemesterRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   return await prisma.status_semester.findMany({
      where: {
         id_riwayat_pendidikan,
      },
      select: {
         id: true,
         periode: {
            select: {
               nama: true,
            },
         },
         semester: true,
         status_mahasiswa: {
            select: {
               nama: true,
            },
         },
         ips: true,
         ipk: true,
         sks_semester: true,
         total_sks: true,
         biaya_kuliah_smt: true,
         pembiayaan: {
            select: {
               nama: true,
            },
         },
         total_sks_lulus: true,
         ipk_lulus: true,
         total_sks_pakai: true,
      },
      orderBy: {
         id_semester: "asc",
      },
   });
};

export const deleteStatusSemesterDelete = async (prisma: PrismaClient, id: string) => {
   return await prisma.status_semester.delete({
      where: { id },
   });
};

export const getKurikulumMahasiswaRepository = async (
   prisma: PrismaClient,
   filter: {
      id_program_studi: string;
      id_tahun_kurikulum: string;
      id_riwayat_pendidikan: string;
   },
) => {
   return await prisma.matakuliah_kurikulum.findMany({
      orderBy: {
         semester: "asc",
      },
      where: {
         id_program_studi: filter.id_program_studi,
         kurikulum_prodi: {
            id_tahun_kurikulum: filter.id_tahun_kurikulum,
            id_program_studi: filter.id_program_studi,
         },
      },
      select: {
         semester: true,
         status: true,
         id_matakuliah: true,
         matakuliah: {
            select: {
               kode: true,
               nama: true,
               sks: true,
            },
         },
         kelas_kuliah: {
            where: {
               id_program_studi: filter.id_program_studi,
               id_tahun_kurikulum: filter.id_tahun_kurikulum,
               krs_detail: {
                  some: {
                     krs: {
                        id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
                     },
                  },
               },
            },
            select: {
               id_matakuliah: true,
               matakuliah: {
                  select: {
                     kode: true,
                     nama: true,
                     sks: true,
                  },
               },
               krs_detail: {
                  where: {
                     krs: {
                        id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
                     },
                  },
                  select: {
                     id: true,
                     is_nilai_pemutihan: true,
                     nilai_huruf: true,
                     is_lulus: true,
                     krs: {
                        select: {
                           status_semester: {
                              select: {
                                 semester: true,
                              },
                           },
                        },
                     },
                  },
               },
            },
         },
         matakuliah_konversi: {
            where: {
               id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
            },
            select: {
               nilai_huruf: true,
               matakuliah_kurikulum: {
                  select: {
                     semester: true,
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
         },
      },
   });
};

export const getPeriodeAktifRepository = async (prisma: PrismaClient) => {
   return await prisma.periode.findFirst({
      where: {
         status: "AKTIF",
      },
      select: {
         id_periode: true,
      },
   });
};

export const getStatusSemesterMahasiswaRepository = async (prisma: PrismaClient, filter: FilterPengisianKRS) => {
   return await prisma.status_semester.findUnique({
      where: {
         id_riwayat_pendidikan_id_semester: {
            id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
            id_semester: filter.id_periode,
         },
      },
      select: {
         sks_semester: true,
         periode: {
            select: {
               id_periode: true,
               nama: true,
            },
         },
         semester: true,
      },
   });
};

export const getKRSTersimpan = async (
   prisma: PrismaClient,
   filter: { id_riwayat_pendidikan: string; id_periode: number; id_program_studi: string },
) => {
   const results = await prisma.krs.findUnique({
      where: {
         id_riwayat_pendidikan_id_periode: {
            id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
            id_periode: filter.id_periode,
         },
      },
      select: {
         id: true,
         status: true,
         krs_detail: {
            select: {
               id: true,
               kelas_kuliah: {
                  select: {
                     nama: true,
                     matakuliah_kurikulum: {
                        select: {
                           semester: true,
                           matakuliah: {
                              select: {
                                 kode: true,
                                 nama: true,
                                 sks: true,
                              },
                           },
                        },
                     },
                     kelas_kuliah_jadwal: {
                        take: 1,
                        orderBy: {
                           sesi: "asc",
                        },
                        select: {
                           tanggal: true,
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
                     },
                  },
               },
               status: true,
            },
         },
      },
   });

   return {
      ...results,
      krs_detail: results?.krs_detail?.map((item) => {
         const kelasKuliahJadwal = item?.kelas_kuliah?.kelas_kuliah_jadwal;

         const tanggal = kelasKuliahJadwal?.length > 0 ? dayjs(kelasKuliahJadwal?.[0]?.tanggal).format("YYYY-MM-DD") : "";
         const jam_mulai = kelasKuliahJadwal?.length > 0 ? formatJam(kelasKuliahJadwal?.[0]?.jam_mulai?.waktu) : "";
         const jam_selesai = kelasKuliahJadwal?.length > 0 ? formatJam(kelasKuliahJadwal?.[0]?.jam_selesai?.waktu) : "";

         return {
            ...item,
            kelas_kuliah: {
               ...item.kelas_kuliah,
               jadwal: {
                  tanggal,
                  jam_mulai,
                  jam_selesai,
               },
            },
         };
      }),
   };
};

export const getDaftarKelasRepository = async (prisma: PrismaClient, filter: FilterPengisianKRS) => {
   const genap_ganjil = getGenapGanjil(filter.id_periode);
   const existMatkul = await getPengisianKRSDaftarKRSTersimpanRepository(prisma, {
      id_periode: filter.id_periode,
      id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
   });

   const kodeMatkul = existMatkul?.krs_detail?.map((item) => item.kelas_kuliah.matakuliah.kode);

   const results = await prisma.sebaran_kelas.findMany({
      where: {
         id_program_studi: filter.id_program_studi,
         kelas_kuliah: {
            id_tahun_kurikulum: filter.id_tahun_kurikulum,
            id_sistem_kuliah: filter.id_sistem_kuliah,
            id_periode: filter.id_periode,
            matakuliah_kurikulum: {
               ...(genap_ganjil && { genap_ganjil }),
               ...(kodeMatkul.length > 0 && {
                  matakuliah: {
                     kode: {
                        notIn: kodeMatkul,
                     },
                  },
               }),
            },
         },
      },
      select: {
         id_kelas_kuliah: true,
         id_program_studi: true,
         kelas_kuliah: {
            select: {
               nama: true,
               kapasitas: true,
               terisi: true,
               matakuliah_kurikulum: {
                  select: {
                     semester: true,
                     matakuliah: {
                        select: {
                           kode: true,
                           nama: true,
                           sks: true,
                        },
                     },
                  },
               },
               kelas_kuliah_jadwal: {
                  take: 1,
                  orderBy: { sesi: "asc" },
                  select: {
                     tanggal: true,
                     jam_mulai: {
                        select: {
                           id: true,
                           waktu: true,
                        },
                     },
                     jam_selesai: {
                        select: {
                           id: true,
                           waktu: true,
                        },
                     },
                  },
               },
            },
         },
      },
      orderBy: [
         {
            kelas_kuliah: {
               matakuliah_kurikulum: { semester: "asc" },
            },
         },
         {
            kelas_kuliah: { nama: "asc" },
         },
      ],
   });

   return results
      .map((item) => {
         const jadwal = (item.kelas_kuliah.kelas_kuliah_jadwal ?? [])
            .map((j) => ({
               tanggal: j.tanggal ? dayjs(j.tanggal).format("YYYY-MM-DD") : "",
               jam_mulai: j.jam_mulai?.waktu ? dayjs.utc(j.jam_mulai.waktu).format("HH:mm") : "",
               jam_selesai: j.jam_selesai?.waktu ? dayjs.utc(j.jam_selesai.waktu).format("HH:mm") : "",
            }))
            .at(0);

         return {
            ...item,
            kelas_kuliah: {
               ...item.kelas_kuliah,
               kelas_kuliah_jadwal: jadwal,
            },
         };
      })
      .filter((item) => Number(item.kelas_kuliah.kapasitas) > Number(item.kelas_kuliah.terisi));
};

type JadwalEntry = {
   tanggal: Date;
   jam_mulai: { waktu: Date };
   jam_selesai: { waktu: Date };
};

export const getEnrolledKelasKuliahJadwalRepository = async (
   prisma: PrismaClient,
   filter: {
      id_riwayat_pendidikan: string;
      id_periode: number;
   },
): Promise<JadwalEntry[]> => {
   const krs = await prisma.krs.findUnique({
      where: {
         id_riwayat_pendidikan_id_periode: {
            id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
            id_periode: filter.id_periode,
         },
      },
      select: {
         krs_detail: {
            select: {
               kelas_kuliah: {
                  select: {
                     kelas_kuliah_jadwal: {
                        select: {
                           tanggal: true,
                           jam_mulai: { select: { waktu: true } },
                           jam_selesai: { select: { waktu: true } },
                        },
                        orderBy: { sesi: "asc" },
                     },
                  },
               },
            },
         },
      },
   });

   if (!krs) return [];

   return krs.krs_detail.flatMap((d) => d.kelas_kuliah.kelas_kuliah_jadwal).filter((j) => j !== null && j !== undefined) as JadwalEntry[];
};

export const getDetailKelasKuliahRepository = async (prisma: PrismaClient, id_kelas_kuliah: string[]) => {
   return await prisma.kelas_kuliah.findMany({
      where: {
         id: {
            in: id_kelas_kuliah,
         },
      },
      select: {
         id: true,
         kapasitas: true,
         terisi: true,
         id_periode: true,
         id_tahun_kurikulum: true,
         id_sistem_kuliah: true,
         id_program_studi: true,
         matakuliah: {
            select: {
               id: true,
               kode: true,
               nama: true,
               sks: true,
            },
         },
         matakuliah_kurikulum: {
            select: {
               id_matakuliah: true,
               semester: true,
               matakuliah: {
                  select: {
                     sks: true,
                  },
               },
            },
         },
         kelas_kuliah_jadwal: {
            select: {
               tanggal: true,
               jam_mulai: { select: { waktu: true } },
               jam_selesai: { select: { waktu: true } },
            },
            orderBy: { sesi: "asc" },
         },
         sebaran_kelas: {
            select: {
               id_program_studi: true,
            },
         },
      },
   });
};

const getDetailSKSSemesterRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string, id_semester: number) => {
   return await prisma.status_semester.findUnique({
      where: {
         id_riwayat_pendidikan_id_semester: {
            id_riwayat_pendidikan,
            id_semester,
         },
      },
      select: {
         sks_semester: true,
      },
   });
};

export const isPeriodeAktifRepository = async (prisma: PrismaClient, id_periode: number) => {
   return (await prisma.periode.count({ where: { id_periode, status: "AKTIF" } })) > 0;
};

/** KRS mahasiswa pada satu periode beserta mata kuliah yang sudah diambil. */
export const getKRSPeriodeRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string, id_periode: number) => {
   return await prisma.krs.findUnique({
      where: {
         id_riwayat_pendidikan_id_periode: {
            id_riwayat_pendidikan,
            id_periode,
         },
      },
      select: {
         status: true,
         krs_detail: {
            select: {
               id_kelas_kuliah: true,
               kelas_kuliah: {
                  select: {
                     matakuliah: { select: { id: true, sks: true } },
                  },
               },
            },
         },
      },
   });
};

export const getMahasiswaStatusSemester = async (prisma: PrismaClient, id_riwayat_pendidikan: string, id_semester: number) => {
   return prisma.status_semester.findUnique({
      where: {
         id_riwayat_pendidikan_id_semester: {
            id_riwayat_pendidikan,
            id_semester,
         },
         id_status_mahasiswa: {
            in: ["A", "M"],
         },
      },
      select: {
         id_status_mahasiswa: true,
         semester: true,
         ips: true,
         sks_semester: true,
      },
   });
};

export const getProdiMahasiswa = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   const rp = await prisma.riwayat_pendidikan.findUnique({
      where: { id: id_riwayat_pendidikan },
      select: {
         nim: true,
         id_prodi: true,
         id_tahun_kurikulum: true,
         id_sistem_kuliah: true,
      },
   });
   return rp ?? null;
};

export const syncKRSRepository = async (prisma: PrismaClient, payload: KrsPayload) => {
   return await prisma.krs.upsert({
      where: {
         id_riwayat_pendidikan_id_periode: {
            id_riwayat_pendidikan: payload.id_riwayat_pendidikan,
            id_periode: payload.id_periode,
         },
      },
      create: { ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
      select: {
         id: true,
         status: true,
      },
   });
};

export const syncKRSDetailRepository = async (prisma: PrismaClient, payload: KrsDetailPayload[]) => {
   return await Promise.all(
      payload.map((item) =>
         prisma.krs_detail.upsert({
            where: {
               id_krs_id_kelas_kuliah: {
                  id_krs: item.id_krs,
                  id_kelas_kuliah: item.id_kelas_kuliah,
               },
            },
            create: {
               ...item,
               nilai_detail: item.nilai_detail as Prisma.InputJsonValue,
            },
            update: {
               ...item,
               nilai_detail: item.nilai_detail as Prisma.InputJsonValue,
            },
         }),
      ),
   );
};

export const getKRSUntukDiajukanRepository = async (prisma: PrismaClient, id_krs: string) => {
   return await prisma.krs.findUnique({
      where: { id: id_krs },
      select: {
         status: true,
         periode: { select: { status: true } },
         status_semester: { select: { id_status_mahasiswa: true } },
         riwayat_pendidikan: { select: { nim: true } },
         _count: { select: { krs_detail: true } },
      },
   });
};

/** Mengajukan KRS. Hanya berhasil jika status masih DRAFT; mengembalikan jumlah KRS yang berubah. */
export const submitAjukanKRSRepository = async (prisma: PrismaClient, payload: { id_krs: string; username?: string }) => {
   const data = { status: "PENGAJUAN" as const, user_modified: payload.username, update_at: DateHelper.now() };

   return await prisma.$transaction(async (tx) => {
      const { count } = await tx.krs.updateMany({
         where: { id: payload.id_krs, status: "DRAFT" },
         data,
      });

      if (count > 0) {
         await tx.krs_detail.updateMany({
            where: { id_krs: payload.id_krs },
            data,
         });
      }

      return count;
   });
};

export const getKRSDetailUntukDihapusRepository = async (prisma: PrismaClient, id_krs_detail: string) => {
   return await prisma.krs_detail.findUnique({
      where: { id: id_krs_detail },
      select: {
         id_krs: true,
         id_kelas_kuliah: true,
         kelas_kuliah: { select: { kunci_nilai: true } },
         krs: {
            select: {
               status: true,
               periode: { select: { status: true } },
               riwayat_pendidikan: { select: { nim: true } },
            },
         },
      },
   });
};

export class KapasitasKelasTerpenuhiError extends Error {}

/**
 * Mengisi satu kursi di setiap kelas; gagal bila ada kelas yang penuh. Panggil di dalam transaksi sebelum mengubah KRS.
 * Dikunci dengan urutan ID yang sama seperti pengisian KRS di service mahasiswa agar tidak terjadi deadlock.
 */
export const isiKursiKelasRepository = async (tx: Prisma.TransactionClient, id_kelas_kuliah: string[]) => {
   for (const id of [...id_kelas_kuliah].sort()) {
      // Raw SQL: `terisi` bisa NULL, sedangkan increment Prisma membiarkan NULL tetap NULL. Satu UPDATE membuat
      // pengecekan kapasitas dan penambahannya atomik. ID dikirim sebagai parameter.
      const updated = await tx.$executeRaw`
         UPDATE "kelas_kuliah"
         SET "terisi" = COALESCE("terisi", 0) + 1
         WHERE "id" = ${id}::uuid
           AND COALESCE("terisi", 0) < "kapasitas"
      `;

      if (updated !== 1) {
         throw new KapasitasKelasTerpenuhiError();
      }
   }
};

/** Mengembalikan satu kursi ke kelas. Panggil di dalam transaksi sebelum mengubah KRS. */
const kembalikanKursiKelasRepository = async (tx: Prisma.TransactionClient, id_kelas_kuliah: string) => {
   // Raw SQL: decrement Prisma tidak bisa menahan nilai di batas 0 (GREATEST) maupun memperlakukan NULL sebagai 0.
   await tx.$executeRaw`
      UPDATE "kelas_kuliah"
      SET "terisi" = GREATEST(COALESCE("terisi", 0) - 1, 0)
      WHERE "id" = ${id_kelas_kuliah}::uuid
   `;
};

/** Status KRS berubah (misalnya diajukan mahasiswa) setelah diperiksa, sehingga kelasnya tidak boleh lagi diubah. */
export class KRSTidakDapatDiubahError extends Error {}

/** Menghapus kelas dari KRS draft dan mengembalikan satu kursi ke kelasnya. */
export const deleteKRSDetailRepository = async (
   prisma: PrismaClient,
   payload: { id_krs_detail: string; id_krs: string; id_kelas_kuliah: string; username?: string },
) => {
   await prisma.$transaction(async (tx) => {
      // Kelas dikunci lebih dulu, lalu KRS: urutan yang sama seperti saat menambah kelas agar tidak deadlock.
      await kembalikanKursiKelasRepository(tx, payload.id_kelas_kuliah);

      const krs = await tx.krs.updateMany({
         where: { id: payload.id_krs, status: "DRAFT" },
         data: { user_modified: payload.username, update_at: DateHelper.now() },
      });
      const detail = await tx.krs_detail.deleteMany({ where: { id: payload.id_krs_detail } });

      if (krs.count === 0 || detail.count === 0) {
         throw new KRSTidakDapatDiubahError();
      }
   });
};

export const getKartuRencanaStudiRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   const results = await prisma.krs.findMany({
      orderBy: {
         id_periode: "desc",
      },
      where: {
         id_riwayat_pendidikan,
      },
      select: {
         id_periode: true,
         periode: {
            select: {
               nama: true,
            },
         },
         krs_detail: {
            select: {
               kelas_kuliah: {
                  select: {
                     nama: true,
                     matakuliah: {
                        select: {
                           kode: true,
                           nama: true,
                           sks: true,
                        },
                     },
                     kelas_kuliah_jadwal: {
                        take: 1,
                        orderBy: { sesi: "asc" },
                        select: {
                           tanggal: true,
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
                     },
                     kelas_kuliah_dosen_pengajar: {
                        take: 1,
                        orderBy: {
                           id: "desc",
                        },
                        select: {
                           nip_dosen_pengajar: true,
                           nama_dosen_pengajar: true,
                        },
                     },
                  },
               },
            },
         },
      },
   });

   return results.map((item) => ({
      ...item,
      krs_detail: item.krs_detail.map((kd) => ({
         ...kd,
         kelas_kuliah: {
            ...kd.kelas_kuliah,
            kelas_kuliah_jadwal: kd.kelas_kuliah.kelas_kuliah_jadwal.map((kk) => ({
               ...kk,
               tanggal: dayjs(kk.tanggal).format("YYYY-MM-DD"),
               jam_mulai: {
                  waktu: dayjs.utc(kk.jam_mulai?.waktu).format("HH:mm"),
               },
               jam_selesai: {
                  waktu: dayjs.utc(kk.jam_selesai?.waktu).format("HH:mm"),
               },
            })),
         },
      })),
   }));
};

export const handleDownloadMahasiswaRepository = async (prisma: PrismaClient, payload: MahasiswaPayload[]) => {
   const BATCH_SIZE = 10;
   let succeeded = 0;
   let failed = 0;
   const idMap = new Map<string, string>();

   for (let i = 0; i < payload.length; i += BATCH_SIZE) {
      const batch = payload.slice(i, i + BATCH_SIZE);
      const results = await Promise.allSettled(
         batch.map(async (item) =>
            prisma.mahasiswa.upsert({
               where: {
                  id_mahasiswa: requireUniqueKey(item.id_mahasiswa, "id_mahasiswa"),
               },
               create: { ...item, id: item.id_mahasiswa ?? undefined, create_at: DateHelper.now() },
               update: { ...item, update_at: DateHelper.now() },
               select: { id: true, id_mahasiswa: true },
            }),
         ),
      );

      for (const r of results) {
         if (r.status === "fulfilled") {
            succeeded++;
            if (r.value.id_mahasiswa) {
               idMap.set(r.value.id_mahasiswa, r.value.id);
            }
         } else {
            failed++;
            console.error(`  Failed upsert:`, r.reason?.message ?? r.reason);
         }
      }
   }

   return { succeeded, failed, idMap };
};

export const handleDownloadAyahRepository = async (prisma: PrismaClient, payload: AyahPayload[]) => {
   const BATCH_SIZE = 10;
   let succeeded = 0;
   let failed = 0;

   for (let i = 0; i < payload.length; i += BATCH_SIZE) {
      const batch = payload.slice(i, i + BATCH_SIZE);
      const results = await Promise.allSettled(
         batch.map((item) =>
            prisma.ayah.upsert({
               where: { id_mahasiswa: item.id_mahasiswa },
               create: item,
               update: item,
            }),
         ),
      );

      for (const r of results) {
         if (r.status === "fulfilled") {
            succeeded++;
         } else {
            failed++;
            console.error(`  Failed upsert ayah:`, r.reason?.message ?? r.reason);
         }
      }
   }

   return { succeeded, failed };
};

export const handleDownloadIbuRepository = async (prisma: PrismaClient, payload: IbuPayload[]) => {
   const BATCH_SIZE = 10;
   let succeeded = 0;
   let failed = 0;

   for (let i = 0; i < payload.length; i += BATCH_SIZE) {
      const batch = payload.slice(i, i + BATCH_SIZE);
      const results = await Promise.allSettled(
         batch.map((item) =>
            prisma.ibu.upsert({
               where: { id_mahasiswa: item.id_mahasiswa },
               create: item,
               update: item,
            }),
         ),
      );

      for (const r of results) {
         if (r.status === "fulfilled") {
            succeeded++;
         } else {
            failed++;
            console.error(`  Failed upsert ibu:`, r.reason?.message ?? r.reason);
         }
      }
   }

   return { succeeded, failed };
};

export const handleDownloadWaliRepository = async (prisma: PrismaClient, payload: WaliPayload[]) => {
   const BATCH_SIZE = 10;
   let succeeded = 0;
   let failed = 0;

   for (let i = 0; i < payload.length; i += BATCH_SIZE) {
      const batch = payload.slice(i, i + BATCH_SIZE);
      const results = await Promise.allSettled(
         batch.map((item) =>
            prisma.wali.upsert({
               where: { id_mahasiswa: item.id_mahasiswa },
               create: item,
               update: item,
            }),
         ),
      );

      for (const r of results) {
         if (r.status === "fulfilled") {
            succeeded++;
         } else {
            failed++;
            console.error(`  Failed upsert wali:`, r.reason?.message ?? r.reason);
         }
      }
   }

   return { succeeded, failed };
};

export const handleDownloadRiwayatPendidikanRepository = async (prisma: PrismaClient, payload: RiwayatPendidikanPayload[]) => {
   return await Promise.all(
      payload.map((item) =>
         prisma.riwayat_pendidikan.upsert({
            where: {
               nim: item.nim,
            },
            create: { ...item, create_at: DateHelper.now() },
            update: { ...item, update_at: DateHelper.now() },
         }),
      ),
   );
};

export const getTahunAjaranRepository = async (prisma: PrismaClient) => {
   return await prisma.tahun_kurikulum.findMany({
      select: {
         id: true,
         tahun: true,
      },
   });
};

export const getJalurPendaftaranRepository = async (prisma: PrismaClient) => {
   return await prisma.jalur_pendaftaran.findMany({
      select: {
         id: true,
         id_jalur_masuk: true,
         id_jenis_pendaftaran: true,
      },
   });
};

export const getProgramStudiRepository = async (prisma: PrismaClient) => {
   return await prisma.program_studi.findMany({
      select: {
         id: true,
         id_prodi_feeder: true,
      },
   });
};

export const getJenisPendaftaranRepository = async (prisma: PrismaClient) => {
   return await prisma.jenis_pendaftaran.findMany({
      select: { id: true },
   });
};

export const getJalurMasukRepository = async (prisma: PrismaClient) => {
   return await prisma.jalur_masuk.findMany({
      select: { id: true },
   });
};

export const getPembiayaanRepository = async (prisma: PrismaClient) => {
   return await prisma.pembiayaan.findMany({
      select: { id: true },
   });
};

export const getSistemKuliahRepository = async (prisma: PrismaClient) => {
   return await prisma.sistem_kuliah.findMany({
      select: { id: true },
   });
};

export const getPeriodeRepository = async (prisma: PrismaClient) => {
   return await prisma.periode.findMany({
      select: { id_periode: true },
   });
};

export const getOptionsSidebarFilterRepository = async (prisma: PrismaClient, cakupan?: string[]) => {
   const prodi = cakupan && { id: { in: cakupan } };
   const queries = {
      program_studi: prisma.program_studi.findMany({
         where: prodi,
         select: {
            id: true,
            nama: true,
            tingkat_pend: {
               select: {
                  jenjang: true,
               },
            },
         },
      }),
      // id_periode_masuk = tahun + semester (20241), angkatan = tahunnya saja
      angkatan: prisma.riwayat_pendidikan
         .groupBy({ by: ["id_periode_masuk"], where: saringProdi(cakupan), orderBy: { id_periode_masuk: "desc" } })
         .then((rows) => [...new Set(rows.map((row) => String(row.id_periode_masuk).slice(0, -1)))].map((tahun) => ({ tahun }))),
      status_mahasiswa: prisma.status_mahasiswa.findMany({
         orderBy: {
            nama: "asc",
         },
      }),
      jenis_keluar: prisma.jenis_keluar.findMany({
         orderBy: {
            nama: "asc",
         },
      }),
      fakultas: prisma.fakultas.findMany({
         where: prodi && { program_studi: { some: prodi } },
         orderBy: {
            nama: "asc",
         },
         select: {
            id: true,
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

const getOptionsDaftarPengisianKRSRepository = async (
   prisma: PrismaClient,
   filter: {
      id_riwayat_pendidikan: string;
      id_program_studi: string;
      id_tahun_kurikulum: string;
      id_periode: number;
   },
) => {
   const queries = {
      agama: prisma.agama.findMany({ orderBy: { id: "asc" } }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const getPeriodeAktifPerkuliahanRepository = async (prisma: PrismaClient) => {
   return await prisma.periode.findFirst({
      where: {
         status: "AKTIF",
      },
      select: {
         id_periode: true,
      },
   });
};

interface KemajuanBelajar {
   id_riwayat_pendidikan: string;
   id_program_studi: string;
   id_tahun_kurikulum: string;
}

export const hitungTotalSKSKurikulumMahasiswaRepository = async (prisma: PrismaClient, filter: KemajuanBelajar) => {
   const results = await prisma.matakuliah_kurikulum.findMany({
      where: {
         id_program_studi: filter.id_program_studi,
         kurikulum_prodi: {
            id_tahun_kurikulum: filter.id_tahun_kurikulum,
         },
      },
      select: {
         matakuliah: {
            select: { sks: true },
         },
      },
   });

   return results.reduce((sum, item) => sum + (Number(item.matakuliah?.sks) ?? 0), 0);
};

export const getTingkatPendidikanMahasiswaRepository = async (prisma: PrismaClient, filter: KemajuanBelajar) => {
   return await prisma.program_studi.findUnique({
      where: {
         id: filter.id_program_studi,
      },
      select: {
         tingkat_pend: {
            select: {
               masa_studi: true,
               max_studi: true,
            },
         },
         informasi_akademik_program_studi: {
            select: {
               sks_lulus_minimal: true,
            },
         },
      },
   });
};

export const getGrafikSKSDiambilMahasiswaRepository = async (prisma: PrismaClient, filter: KemajuanBelajar) => {
   return await prisma.status_semester.findMany({
      where: {
         id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
      },
      select: {
         semester: true,
         sks_semester: true,
         sks_lulus: true,
         periode: {
            select: {
               nama: true,
            },
         },
         ipk: true,
         ipk_lulus: true,
         ips: true,
      },
      orderBy: {
         id_semester: "asc",
      },
   });
};

export const getKartuHasilStudiRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   return await prisma.krs.findMany({
      orderBy: {
         id_periode: "desc",
      },
      where: {
         id_riwayat_pendidikan,
      },
      select: {
         id_periode: true,
         periode: {
            select: {
               nama: true,
            },
         },
         krs_detail: {
            select: {
               nilai_angka: true,
               nilai_indeks: true,
               nilai_bobot: true,
               nilai_huruf: true,
               transkrip: true,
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
         },
      },
   });
};

export const getTranskripRepository = async (
   prisma: PrismaClient,
   filter: {
      id_riwayat_pendidikan: string;
   },
) => {
   const [krsDetail, matakuliahKonversi] = await Promise.all([
      prisma.krs_detail.findMany({
         where: {
            krs: {
               id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
            },
            transkrip: "IYA",
         },
         select: {
            nilai_huruf: true,
            nilai_indeks: true,
            nilai_bobot: true,
            kelas_kuliah: {
               select: {
                  matakuliah: {
                     select: {
                        kode: true,
                        nama: true,
                        sks: true,
                     },
                  },
                  matakuliah_kurikulum: {
                     select: {
                        semester: true,
                     },
                  },
               },
            },
         },
      }),
      prisma.matakuliah_konversi.findMany({
         where: {
            id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
            transkrip: "IYA",
         },
         select: {
            matakuliah_kurikulum: {
               select: {
                  semester: true,
                  matakuliah: {
                     select: {
                        kode: true,
                        nama: true,
                        sks: true,
                     },
                  },
               },
            },
            nilai_huruf: true,
            nilai_indeks: true,
            nilai_bobot: true,
            transkrip: true,
         },
      }),
   ]);

   const result = [
      ...krsDetail.map((item) => ({
         nilai_huruf: item.nilai_huruf,
         nilai_indeks: item.nilai_indeks,
         nilai_bobot: item.nilai_bobot,
         kode: item.kelas_kuliah.matakuliah.kode,
         nama: item.kelas_kuliah.matakuliah.nama,
         sks: item.kelas_kuliah.matakuliah.sks,
         semester: item.kelas_kuliah.matakuliah_kurikulum.semester,
         transkrip: "IYA" as const,
      })),

      ...matakuliahKonversi.map((item) => ({
         nilai_huruf: item.nilai_huruf,
         nilai_indeks: item.nilai_indeks,
         nilai_bobot: item.nilai_bobot,
         kode: item.matakuliah_kurikulum.matakuliah.kode,
         nama: item.matakuliah_kurikulum.matakuliah.nama,
         sks: item.matakuliah_kurikulum.matakuliah.sks,
         semester: item.matakuliah_kurikulum.semester,
         transkrip: item.transkrip,
      })),
   ];

   return result.sort((a, b) => {
      const semesterCompare = Number(a.semester) - Number(b.semester);

      if (semesterCompare !== 0) {
         return semesterCompare;
      }

      return a.kode.localeCompare(b.kode);
   });
};

export const getTranskripOBERepository = async (
   prisma: PrismaClient,
   filter: {
      id_program_studi: string;
      id_tahun_kurikulum: string;
      id_riwayat_pendidikan: string;
   },
) => {
   const results = await prisma.manajemen_cpl.findMany({
      orderBy: { kode: "asc" },
      where: {
         manajemen_capaian: {
            id_tahun_kurikulum: filter.id_tahun_kurikulum,
            id_program_studi: filter.id_program_studi,
         },
      },
      select: {
         kode: true,
         deskripsi: true,
         target: true,
         pemetaan_cpl_mk: {
            where: {
               is_digunakan: "IYA",
            },
            select: {
               matakuliah: {
                  select: {
                     kode: true,
                     nama: true,
                     sks: true,
                     matakuliah_kurikulum: {
                        orderBy: { semester: "asc" },
                        where: {
                           id_program_studi: filter.id_program_studi,
                           kurikulum_prodi: {
                              id_tahun_kurikulum: filter.id_tahun_kurikulum,
                           },
                        },
                        select: {
                           status: true,
                           semester: true,
                           kelas_kuliah: {
                              where: {
                                 id_program_studi: filter.id_program_studi,
                                 id_tahun_kurikulum: filter.id_tahun_kurikulum,
                                 krs_detail: {
                                    some: {
                                       krs: {
                                          id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
                                       },
                                    },
                                 },
                              },
                              select: {
                                 krs_detail: {
                                    where: {
                                       krs: {
                                          id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
                                       },
                                    },
                                    select: {
                                       nilai_angka: true,
                                    },
                                 },
                              },
                           },
                        },
                     },
                  },
               },
            },
         },
      },
   });

   return results?.map((item) => {
      const items = {
         ...item,
         pemetaan_cpl_mk: item.pemetaan_cpl_mk
            .map((pcm) => {
               const mkKurikulum = pcm?.matakuliah?.matakuliah_kurikulum?.[0];
               const kelasKuliah = mkKurikulum?.kelas_kuliah?.[0];
               const krsDetail = kelasKuliah?.krs_detail?.[0];

               return {
                  ...pcm,
                  matakuliah: {
                     ...pcm.matakuliah,
                     matakuliah_kurikulum: { ...mkKurikulum, kelas_kuliah: { ...kelasKuliah, krs_detail: { ...krsDetail } } },
                  },
               };
            })
            .sort((a, b) => {
               const semA = Number(a.matakuliah?.matakuliah_kurikulum?.semester || Infinity);
               const semB = Number(b.matakuliah?.matakuliah_kurikulum?.semester || Infinity);
               return semA - semB;
            }),
      };

      // Jumlah MK yang memiliki kelas kuliah dan KRS detail
      const mk_diambil = items.pemetaan_cpl_mk.filter((item) =>
         Object.hasOwn(item?.matakuliah?.matakuliah_kurikulum?.kelas_kuliah?.krs_detail ?? {}, "nilai_angka"),
      ).length;

      // Total nilai dari KRS detail
      const total_nilai = items.pemetaan_cpl_mk.reduce((total, item) => {
         const nilai = item.matakuliah?.matakuliah_kurikulum?.kelas_kuliah?.krs_detail?.nilai_angka;
         return total + (Number(nilai) || 0);
      }, 0);

      // Rerata berdasarkan MK yang sudah diambil
      const rerata = mk_diambil > 0 ? total_nilai / mk_diambil : 0;

      // Capaian berdasarkan seluruh MK yang dipetakan
      const mk_pemetaan = item.pemetaan_cpl_mk.length;
      const capaian = (mk_pemetaan > 0 ? total_nilai / mk_pemetaan : 0).toFixed(2);

      return { ...items, mk_diambil, total_nilai, rerata, mk_pemetaan, capaian };
   });
};

export const getNilaiKuliahRepository = async (
   prisma: PrismaClient,
   filter: { id_riwayat_pendidikan: string; id_program_studi: string },
) => {
   const queries = {
      krs: prisma.krs.findMany({
         orderBy: {
            id_periode: "desc",
         },
         where: {
            id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
         },
         select: {
            id_periode: true,
            periode: {
               select: {
                  nama: true,
               },
            },
            krs_detail: {
               select: {
                  nilai_angka: true,
                  nilai_detail: true,
                  nilai_huruf: true,
                  kelas_kuliah: {
                     select: {
                        id_matakuliah: true,
                        nama: true,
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
            },
         },
      }),
      rencana_evaluasi: prisma.rencana_evaluasi.findMany({
         where: {
            id_program_studi: filter.id_program_studi,
         },
         select: {
            id: true,
            bobot: true,
            id_matakuliah: true,
            unsur_nilai: {
               select: {
                  nama: true,
               },
            },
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

export const getGrafikIndeksPrestasiRepository = async (prisma: PrismaClient, filter: { id_riwayat_pendidikan: string }) => {
   return await prisma.status_semester.findMany({
      orderBy: {
         semester: "asc",
      },
      where: {
         id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
      },
      select: {
         semester: true,
         ipk: true,
         ips: true,
         ipk_lulus: true,
      },
   });
};

export const hitungSKSTempuhMahasiswaRepository = async (
   prisma: PrismaClient,
   filter: { id_riwayat_pendidikan: string; id_program_studi: string; id_tahun_kurikulum: string },
) => {
   const [totalSKS, sksLulus] = await Promise.all([
      prisma.matakuliah.aggregate({
         where: {
            matakuliah_kurikulum: {
               some: {
                  id_program_studi: filter.id_program_studi,
                  kurikulum_prodi: {
                     id_tahun_kurikulum: filter.id_tahun_kurikulum,
                  },
               },
            },
         },
         _sum: {
            sks: true,
         },
      }),
      prisma.status_semester.aggregate({
         where: {
            id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
         },
         _sum: {
            sks_lulus: true,
         },
      }),
   ]);

   const sks_lulus = sksLulus?._sum?.sks_lulus ?? 0;
   const total_sks = totalSKS?._sum?.sks ?? 0;

   return {
      sks_lulus,
      total_sks,
      belum_lulus: Number(total_sks) - Number(sks_lulus),
   };
};

export const hitungPerbandinganNilaiRepository = async (prisma: PrismaClient, filter: { id_riwayat_pendidikan: string }) => {
   const details = await prisma.krs_detail.findMany({
      where: {
         nilai_huruf: {
            not: null,
         },
         krs: {
            id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
         },
      },
      select: {
         nilai_huruf: true,
         kelas_kuliah: {
            select: {
               matakuliah: {
                  select: {
                     sks: true,
                  },
               },
            },
         },
      },
   });

   return Object.values(
      details.reduce<Record<string, { nilai_huruf: string; sum_sks: number }>>((acc, item) => {
         const nilaiHuruf = item.nilai_huruf!;
         const sks = Number(item.kelas_kuliah.matakuliah.sks ?? 0);

         if (!acc[nilaiHuruf]) {
            acc[nilaiHuruf] = {
               nilai_huruf: nilaiHuruf,
               sum_sks: 0,
            };
         }

         acc[nilaiHuruf].sum_sks += sks;

         return acc;
      }, {}),
   ).sort((a, b) => a.nilai_huruf.localeCompare(b.nilai_huruf));
};

export const getDetailStatusSemesterRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.status_semester.findUnique({
      where: { id },
      select: {
         id: true,
         id_riwayat_pendidikan: true,
         id_semester: true,
         semester: true,
         id_status_mahasiswa: true,
         ips: true,
         ipk: true,
         sks_semester: true,
         total_sks: true,
         biaya_kuliah_smt: true,
         id_pembiayaan: true,
         total_sks_lulus: true,
         ipk_lulus: true,
         sks_lulus: true,
      },
   });
};

export const getFinalisasiMKRepository = async (
   prisma: PrismaClient,
   filter: {
      id_riwayat_pendidikan: string;
      id_program_studi: string;
      id_tahun_kurikulum: string;
   },
) => {
   return await prisma.krs_detail.findMany({
      orderBy: {
         krs: { id_periode: "asc" },
      },
      where: {
         krs: {
            id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
         },
      },
      select: {
         id: true,
         is_lulus: true,
         nilai_angka: true,
         nilai_huruf: true,
         transkrip: true,
         kelas_kuliah: {
            select: {
               matakuliah: {
                  select: {
                     kode: true,
                     nama: true,
                     sks: true,
                     matakuliah_kurikulum: {
                        where: {
                           kurikulum_prodi: {
                              id_tahun_kurikulum: filter.id_tahun_kurikulum,
                              id_program_studi: filter.id_program_studi,
                           },
                        },
                        select: {
                           semester: true,
                           status: true,
                        },
                     },
                  },
               },
            },
         },
      },
   });
};

export const submitFinalisasiMKRepository = async (
   prisma: PrismaClient,
   payload: { id: string; transkrip: IyaTidak; user_modified: string }[],
) => {
   return prisma.$transaction(async (tx) => {
      const updateAt = DateHelper.now();

      return Promise.all(
         payload.map(({ id, transkrip, user_modified }) =>
            tx.krs_detail.update({
               where: { id },
               data: {
                  transkrip,
                  user_modified,
                  update_at: updateAt,
               },
            }),
         ),
      );
   });
};

export const submitFinalisasiMKMatakuliahKonversiRepository = async (
   prisma: PrismaClient,
   payload: { id: string; transkrip: IyaTidak; user_modified: string }[],
) => {
   return prisma.$transaction(async (tx) => {
      const updateAt = DateHelper.now();

      return Promise.all(
         payload.map(({ id, transkrip, user_modified }) =>
            tx.matakuliah_konversi.update({
               where: { id },
               data: {
                  transkrip,
                  user_modified,
                  update_at: updateAt,
               },
            }),
         ),
      );
   });
};

export const getDaftarMatakuliahKonversiRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   return await prisma.matakuliah_konversi.findMany({
      orderBy: {
         matakuliah_kurikulum: {
            semester: "asc",
         },
      },
      where: {
         id_riwayat_pendidikan,
      },
      select: {
         id: true,
         matakuliah_kurikulum: {
            select: {
               semester: true,
               status: true,
               matakuliah: {
                  select: {
                     kode: true,
                     nama: true,
                     sks: true,
                  },
               },
            },
         },
         kode_mk_asal: true,
         nama_mk_asal: true,
         sks_mk_asal: true,
         nilai_huruf_asal: true,
         nilai_huruf: true,
         nilai_angka: true,
         nilai_indeks: true,
         nilai_bobot: true,
         transkrip: true,
      },
   });
};

export const updateStatusRiwayatPendidikanRepository = async (prisma: PrismaClient, id: string, id_status_mahasiswa: string) => {
   return await prisma.riwayat_pendidikan.update({
      where: {
         id,
      },
      data: {
         id_status_mahasiswa,
      },
   });
};

export const restoreRiwayatPendidikanStatusMahasiswaRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   const statusSemester = await prisma.status_semester.findMany({
      where: {
         id_riwayat_pendidikan,
      },
      orderBy: {
         id_semester: "desc",
      },
      select: {
         id_semester: true,
         id_status_mahasiswa: true,
      },
   });

   const lastSemester = statusSemester.find((item) => !String(item.id_semester).endsWith("3"));

   await updateStatusRiwayatPendidikanRepository(prisma, id_riwayat_pendidikan, lastSemester?.id_status_mahasiswa ?? "N");
};

export const submitHitungUlangStatusSemesterRepository = async (prisma: PrismaClient, payload: StatusSemesterPayload[]) => {
   return await prisma.$transaction(
      payload.map((item) =>
         prisma.status_semester.update({
            where: {
               id_riwayat_pendidikan_id_semester: {
                  id_riwayat_pendidikan: item.id_riwayat_pendidikan,
                  id_semester: item.id_semester,
               },
            },
            data: { ...item, update_at: DateHelper.now() },
         }),
      ),
   );
};

export const getPrepareDataHitungUlangStatusSemesterRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   return await prisma.status_semester.findMany({
      where: {
         id_riwayat_pendidikan,
      },
      orderBy: {
         id_semester: "asc",
      },
      select: {
         id_riwayat_pendidikan: true,
         id_semester: true,
         id_status_mahasiswa: true,
         sks_semester: true,
         total_sks: true,
         biaya_kuliah_smt: true,
         id_pembiayaan: true,
         krs: {
            select: {
               krs_detail: {
                  select: {
                     is_lulus: true,
                     nilai_bobot: true,
                     dipakai: true,
                     kelas_kuliah: {
                        select: {
                           kunci_nilai: true,
                           matakuliah: {
                              select: {
                                 sks: true,
                              },
                           },
                        },
                     },
                  },
               },
            },
         },
      },
   });
};

export const getCariMahasiswaRepository = async (prisma: PrismaClient, keyword: string) => {
   return await prisma.riwayat_pendidikan.findMany({
      take: 25,
      where: {
         ...(keyword && {
            OR: [
               {
                  nim: {
                     contains: keyword,
                     mode: "insensitive",
                  },
               },
               {
                  mahasiswa: {
                     nama_mahasiswa: {
                        contains: keyword,
                        mode: "insensitive",
                     },
                  },
               },
            ],
         }),
      },
      select: {
         id: true,
         nim: true,
         mahasiswa: {
            select: {
               nama_mahasiswa: true,
            },
         },
         id_prodi: true,
         program_studi: {
            select: {
               id_fakultas: true,
            },
         },
      },
   });
};

export const getDaftarStatusSemesterMahasiswaRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   return await prisma.status_semester.findMany({
      orderBy: {
         id_semester: "desc",
      },
      where: {
         id_riwayat_pendidikan,
      },
      select: {
         id_semester: true,
         periode: {
            select: {
               nama: true,
            },
         },
      },
   });
};

export const getDaftarSuntingKRSRepository = async (
   prisma: PrismaClient,
   filter: {
      id_riwayat_pendidikan: string;
      id_semester: number;
   },
) => {
   return await prisma.krs_detail.findMany({
      where: {
         krs: {
            id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
            id_periode: filter.id_semester,
         },
      },
      select: {
         id: true,
         kelas_kuliah: {
            select: {
               nama: true,
               kunci_nilai: true,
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
         nilai_indeks: true,
         is_lulus: true,
      },
   });
};

export const getConfigAddMatakuliahSuntigKRSRepository = async (
   prisma: PrismaClient,
   filter: {
      id_riwayat_pendidikan: string;
      id_semester: number;
   },
) => {
   const riwayatPendidikan = await prisma.riwayat_pendidikan.findUnique({
      where: { id: filter.id_riwayat_pendidikan },
      select: {
         id_prodi: true,
         id_tahun_kurikulum: true,
         krs: {
            where: { id_periode: filter.id_semester },
            select: {
               krs_detail: {
                  select: {
                     kelas_kuliah: {
                        select: {
                           id_matakuliah: true,
                        },
                     },
                  },
               },
            },
         },
      },
   });

   const id_matakuliah = riwayatPendidikan?.krs.flatMap((krs) => krs.krs_detail.map((detail) => detail.kelas_kuliah.id_matakuliah)) ?? [];

   // Tanpa tahun kurikulum tidak ada kelas yang cocok (dulu disaring dengan id 0).
   if (!riwayatPendidikan?.id_tahun_kurikulum) {
      return [];
   }

   return await prisma.kelas_kuliah
      .findMany({
         orderBy: {
            nama: "asc",
         },
         where: {
            id_periode: filter.id_semester,
            id_tahun_kurikulum: riwayatPendidikan.id_tahun_kurikulum,
            OR: [
               { id_program_studi: riwayatPendidikan?.id_prodi },
               {
                  sebaran_kelas: {
                     some: {
                        id_program_studi: riwayatPendidikan?.id_prodi,
                     },
                  },
               },
            ],
            ...(id_matakuliah && {
               id_matakuliah: {
                  notIn: id_matakuliah,
               },
            }),
         },
         select: {
            id: true,
            nama: true,
            kapasitas: true,
            terisi: true,
            matakuliah: {
               select: {
                  kode: true,
                  nama: true,
                  sks: true,
               },
            },
            kelas_kuliah_jadwal: {
               take: 1,
               orderBy: { sesi: "asc" },
               where: {
                  status_jadwal: "TERJADWAL",
               },
               select: {
                  id_jam_mulai: true,
                  id_jam_selesai: true,
                  tanggal: true,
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
            },
         },
      })
      .then((items) => items.filter((e) => Number(e.kapasitas) > Number(e.terisi)))
      .then((items) =>
         items.map((item) => ({
            ...item,
            kelas_kuliah_jadwal: item.kelas_kuliah_jadwal.map((kkj) => ({
               ...kkj,
               jam_mulai: {
                  waktu: formatJam(kkj.jam_mulai?.waktu),
               },
               jam_selesai: {
                  waktu: formatJam(kkj.jam_selesai?.waktu),
               },
            })),
         })),
      );
};

export const upsertKRSRepository = async (prisma: PrismaClient, payload: KrsPayload) => {
   return await prisma.krs.upsert({
      where: {
         id_riwayat_pendidikan_id_periode: {
            id_riwayat_pendidikan: payload.id_riwayat_pendidikan,
            id_periode: payload.id_periode,
         },
      },
      create: { ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
      select: {
         id: true,
      },
   });
};

export const createKRSDetailSuntingKRSRepository = async (prisma: PrismaClient, payload: KrsDetailPayload[]) => {
   return await prisma.krs_detail.createMany({
      data: payload.map((item) => ({
         ...item,
         nilai_detail: item.nilai_detail as Prisma.InputJsonValue,
         create_at: DateHelper.now(),
      })),
   });
};

/** Menghapus kelas dari KRS dan mengembalikan satu kursi ke kelasnya. */
export const deleteSuntigKRSRepository = async (prisma: PrismaClient, payload: { id_krs_detail: string; id_kelas_kuliah: string }) => {
   await prisma.$transaction(async (tx) => {
      await kembalikanKursiKelasRepository(tx, payload.id_kelas_kuliah);
      await tx.krs_detail.delete({ where: { id: payload.id_krs_detail } });
   });
};

export const getPengisianKRSDaftarKRSTersimpanRepository = async (
   prisma: PrismaClient,
   filter: {
      id_riwayat_pendidikan: string;
      id_periode: number;
   },
) => {
   return prisma.krs
      .findUnique({
         where: {
            id_riwayat_pendidikan_id_periode: {
               id_riwayat_pendidikan: filter.id_riwayat_pendidikan,
               id_periode: filter.id_periode,
            },
         },
         select: {
            id: true,
            id_periode: true,
            status: true,
            catatan: true,
            krs_detail: {
               select: {
                  id: true,
                  status: true,
                  kelas_kuliah: {
                     select: {
                        nama: true,
                        matakuliah: {
                           select: {
                              kode: true,
                              nama: true,
                              sks: true,
                           },
                        },
                        matakuliah_kurikulum: {
                           select: {
                              semester: true,
                           },
                        },
                        kelas_kuliah_jadwal: {
                           take: 1,
                           orderBy: { sesi: "asc" },
                           select: {
                              id: true,
                              tanggal: true,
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
                              ruang_kuliah: {
                                 select: {
                                    nama: true,
                                 },
                              },
                           },
                        },
                     },
                  },
               },
            },
         },
      })
      .then((krs) => {
         return {
            ...krs,
            krs_detail:
               krs?.krs_detail?.map((item) => {
                  return {
                     ...item,
                     kelas_kuliah: {
                        ...item.kelas_kuliah,
                        kelas_kuliah_jadwal:
                           item.kelas_kuliah.kelas_kuliah_jadwal.map((jadwal) => {
                              return {
                                 ...jadwal,
                                 tanggal: formatTanggal(jadwal?.tanggal),
                                 jam_mulai: {
                                    waktu: formatJam(jadwal?.jam_mulai?.waktu),
                                 },
                                 jam_selesai: {
                                    waktu: formatJam(jadwal?.jam_selesai?.waktu),
                                 },
                              };
                           }) ?? [],
                     },
                  };
               }) ?? [],
         };
      });
};

export const getPengambilanMatakuliahRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   return await prisma.krs_detail.findMany({
      where: { status: "DISETUJUI", krs: { id_riwayat_pendidikan } },
      select: {
         nilai_huruf: true,
         is_lulus: true,
         krs: { select: { id_periode: true, periode: { select: { nama: true } } } },
         kelas_kuliah: { select: { matakuliah: { select: { id: true, kode: true, nama: true, sks: true } } } },
      },
   });
};

export const getBerhentiStudiRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   return await prisma.lulus_do.findUnique({
      where: { id_riwayat_pendidikan },
      select: {
         id_jenis_keluar: true,
         tanggal_keluar: true,
         keterangan: true,
         nomor_sk_yudisium: true,
         tanggal_sk_yudisium: true,
         ipk: true,
         nomor_ijazah: true,
         judul_skripsi: true,
         jenis_keluar: { select: { nama: true } },
         periode: { select: { nama: true } },
      },
   });
};

export const getWisudaRepository = async (prisma: PrismaClient, id_riwayat_pendidikan: string) => {
   const [peserta_yudisium, peserta_wisuda] = await Promise.all([
      prisma.peserta_yudisium.findUnique({
         where: { id_riwayat_pendidikan },
         select: {
            tanggal_sk_yudisium: true,
            nomor_sk_yudisium: true,
            tanggal_ijazah: true,
            nomor_ijazah_nasional: true,
            tanggal_transkrip: true,
            nomor_transkrip: true,
            tanggal_pengambilan_ijazah: true,
            ipk: true,
            predikat_kelulusan: { select: { nama_id: true } },
            periode_yudisium: { select: { nama: true, periode: { select: { nama: true } } } },
         },
      }),
      prisma.peserta_wisuda.findMany({
         where: { id_riwayat_pendidikan },
         orderBy: { periode_wisuda: { id_periode: "desc" } },
         select: {
            id: true,
            setuju_ikut_wisuda: true,
            validasi_mengikuti_wisuda: true,
            hadir_dalam_wisuda: true,
            jumlah_undangan: true,
            periode_wisuda: { select: { nama: true, periode: { select: { nama: true } } } },
         },
      }),
   ]);

   return { peserta_yudisium, peserta_wisuda };
};
