import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { KelasKuliahPayload } from "../../../../../types/kelas_kuliah";
import { KelasKuliahDosenPengajarPayload } from "../../../../../types/kelas_kuliah_dosen_pengajar";
import { DateHelper } from "../../../../common/date";
import { KelasKuliahJadwalPayload } from "../../../../../types/kelas_kuliah_jadwal";
import { SebaranKelasPayload } from "../../../../../types/sebaran_kelas";
import "dayjs/locale/id";
import { KontrakKuliahPayload } from "../../../../../types/kontrak_kuliah";
import { PresensiMahasiswaPayload } from "../../../../../types/presensi_mahasiswa";
import { KrsDetailPayload } from "../../../../../types/krs_detail";

dayjs.locale("id");
dayjs.extend(utc);

export const getAllRepository = async (
   prisma: PrismaClient,
   take: number,
   skip: number,
   params: { search: string; id_program_studi: string | null; id_periode: number },
) => {
   const queries = {
      data: prisma.kelas_kuliah.findMany({
         take,
         skip,
         where: {
            ...(params.id_program_studi && {
               id_program_studi: params.id_program_studi,
            }),
            ...(params.id_periode && {
               id_periode: params.id_periode,
            }),
            ...(params.search && {
               OR: [
                  {
                     nama: {
                        contains: params.search,
                        mode: "insensitive",
                     },
                  },
                  {
                     matakuliah: {
                        kode: {
                           contains: params.search,
                           mode: "insensitive",
                        },
                     },
                  },
                  {
                     matakuliah: {
                        nama: {
                           contains: params.search,
                           mode: "insensitive",
                        },
                     },
                  },
               ],
            }),
         },
         select: {
            id: true,
            tahun_kurikulum: {
               select: { tahun: true },
            },
            matakuliah: {
               select: { kode: true, nama: true, sks: true },
            },
            program_studi: {
               select: {
                  nama: true,
                  tingkat_pend: { select: { jenjang: true } },
               },
            },
            nama: true,
            kelas_kuliah_dosen_pengajar: {
               where: { status: "UTAMA" },
               select: { nip_dosen_pengajar: true, nama_dosen_pengajar: true },
            },
            kelas_kuliah_jadwal: {
               take: 1,
               select: {
                  tanggal: true,
                  jam_mulai: { select: { waktu: true } },
                  jam_selesai: { select: { waktu: true } },
               },
               orderBy: { sesi: "asc" },
            },
            kapasitas: true,
         },
         orderBy: {
            tahun_kurikulum: {
               tahun: "desc",
            },
         },
      }),
      total: prisma.kelas_kuliah.count({
         where: {
            ...(params.id_program_studi && {
               id_program_studi: params.id_program_studi,
            }),
            ...(params.id_periode && {
               id_periode: params.id_periode,
            }),
            ...(params.search && {
               OR: [
                  {
                     nama: {
                        contains: params.search,
                        mode: "insensitive",
                     },
                  },
                  {
                     matakuliah: {
                        kode: {
                           contains: params.search,
                           mode: "insensitive",
                        },
                     },
                  },
                  {
                     matakuliah: {
                        nama: {
                           contains: params.search,
                           mode: "insensitive",
                        },
                     },
                  },
               ],
            }),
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

export const getOptionsRepository = async (prisma: PrismaClient) => {
   const [
      ruang_kuliah,
      slot_waktu,
      metode_pembelajaran,
      periode,
      program_studi,
      tahun_kurikulum,
      sistem_kuliah,
      lingkup_kelas,
      mode_kelas,
      jenis_pertemuan,
   ] = await Promise.all([
      prisma.ruang_kuliah.findMany({
         orderBy: { kode: "asc" },
         select: {
            id: true,
            kode: true,
            nama: true,
            keterangan: true,
            fakultas: {
               select: {
                  nama: true,
               },
            },
            program_studi: {
               select: {
                  nama: true,
               },
            },
         },
      }),

      prisma.slot_waktu.findMany({
         orderBy: {
            id: "asc",
         },
         select: {
            id: true,
            waktu: true,
         },
      }),

      prisma.metode_pembelajaran.findMany({
         orderBy: {
            id: "asc",
         },
      }),

      prisma.periode.findMany({
         take: 5,
         orderBy: {
            id_periode: "desc",
         },
         select: {
            id_periode: true,
            nama: true,
            status: true,
            tanggal_awal_kuliah: true,
            tanggal_akhir_kuliah: true,
            tanggal_awal_uts: true,
            tanggal_akhir_uts: true,
         },
      }),

      prisma.program_studi.findMany({
         orderBy: [
            {
               nama: "asc",
            },
            {
               tingkat_pend: {
                  jenjang: "asc",
               },
            },
         ],
         select: {
            id: true,
            nama: true,
            id_fakultas: true,
            tingkat_pend: {
               select: {
                  jenjang: true,
               },
            },
            fakultas: {
               select: {
                  nama: true,
               },
            },
            kurikulum_prodi: {
               select: {
                  id: true,
                  id_program_studi: true,
                  id_tahun_kurikulum: true,
               },
            },
         },
      }),

      prisma.tahun_kurikulum.findMany({
         orderBy: {
            tahun: "desc",
         },
         select: {
            id: true,
            tahun: true,
         },
      }),

      prisma.sistem_kuliah.findMany({
         orderBy: {
            nama: "asc",
         },
         select: {
            id: true,
            nama: true,
         },
      }),

      prisma.lingkup_kelas.findMany({
         orderBy: {
            nama: "asc",
         },
      }),

      prisma.mode_kelas.findMany({
         orderBy: {
            nama: "asc",
         },
      }),

      prisma.jenis_pertemuan.findMany({
         orderBy: {
            id: "asc",
         },
         select: {
            id: true,
            nama: true,
         },
      }),
   ]);

   return {
      ruang_kuliah,
      slot_waktu: slot_waktu.map((item) => ({
         ...item,
         waktu: dayjs.utc(item.waktu).format("HH:mm"),
      })),
      metode_pembelajaran,
      periode,
      program_studi,
      tahun_kurikulum,
      sistem_kuliah,
      lingkup_kelas,
      mode_kelas,
      jenis_pertemuan,
   };
};

export const cariMatakuliahRepository = async (prisma: PrismaClient, id_program_studi: string, id_tahun_kurikulum: string) => {
   return await prisma.matakuliah_kurikulum.findMany({
      where: {
         id_program_studi,
         kurikulum_prodi: {
            id_tahun_kurikulum,
         },
      },
      select: {
         id_matakuliah: true,
         semester: true,
         matakuliah: {
            select: {
               kode: true,
               nama: true,
               sks: true,
            },
         },
      },
      orderBy: {
         semester: "asc",
      },
   });
};

export const checkDuplicateKelasKuliah = async (
   prisma: PrismaClient,
   id_program_studi: string,
   id_matakuliah: string,
   id_periode: number,
   id_tahun_kurikulum: string,
   nama: string,
   id?: string,
) => {
   return await prisma.kelas_kuliah.count({
      where: {
         id_program_studi,
         id_matakuliah,
         id_periode,
         id_tahun_kurikulum,
         nama: {
            equals: nama,
            mode: "insensitive",
         },
         ...(id && {
            id: {
               not: id,
            },
         }),
      },
   });
};

export const createRepository = async (prisma: PrismaClient, payload: KelasKuliahPayload) => {
   return await prisma.kelas_kuliah.create({
      data: payload,
      select: {
         id: true,
      },
   });
};

export const updateRepository = async (prisma: PrismaClient, id: string, payload: KelasKuliahPayload) => {
   return await prisma.kelas_kuliah.update({
      where: { id },
      data: payload,
   });
};

export const deleteRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.$transaction(async (tx) => {
      await tx.kontrak_kuliah.deleteMany({ where: { id_kelas_kuliah: id } });
      await tx.sebaran_kelas.deleteMany({ where: { id_kelas_kuliah: id } });
      await tx.kelas_kuliah_jadwal.deleteMany({ where: { id_kelas_kuliah: id } });
      await tx.kelas_kuliah_dosen_pengajar.deleteMany({ where: { id_kelas_kuliah: id } });
      await tx.kelas_kuliah.delete({ where: { id } });
   });
};

export const syncDosenPengajar = async (prisma: PrismaClient, payload: KelasKuliahDosenPengajarPayload) => {
   return await prisma.kelas_kuliah_dosen_pengajar.upsert({
      where: {
         id_kelas_kuliah_nip_dosen_pengajar: {
            id_kelas_kuliah: payload.id_kelas_kuliah,
            nip_dosen_pengajar: String(payload.nip_dosen_pengajar),
         },
      },
      create: { ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
   });
};

export const syncJadwalPerkuliahan = async (prisma: PrismaClient, payload: KelasKuliahJadwalPayload[]) => {
   return await Promise.all(
      payload.map((item) =>
         prisma.kelas_kuliah_jadwal.upsert({
            where: {
               id_kelas_kuliah_sesi: {
                  id_kelas_kuliah: item.id_kelas_kuliah,
                  sesi: item.sesi,
               },
            },
            create: { ...item, create_at: DateHelper.now() },
            update: { ...item, update_at: DateHelper.now() },
         }),
      ),
   );
};

export const checkBentrokJadwal = async (
   prisma: PrismaClient,
   id_jam_mulai: string,
   id_jam_selesai: string,
   tanggal: Date[],
   nipDosen: string,
   id_ruang_kuliah: string,
   id_periode: number,
   id_kelas_kuliah?: string,
) => {
   if (!id_jam_mulai || !id_jam_selesai) {
      return {
         dosen: [],
         ruangan: [],
      };
   }

   const [slotMulaiInput, slotSelesaiInput] = await Promise.all([
      prisma.slot_waktu.findUniqueOrThrow({
         where: { id: id_jam_mulai },
         select: { waktu: true },
      }),
      prisma.slot_waktu.findUniqueOrThrow({
         where: { id: id_jam_selesai },
         select: { waktu: true },
      }),
   ]);

   const result = await prisma.kelas_kuliah_jadwal.findMany({
      where: {
         ...(id_kelas_kuliah && {
            id_kelas_kuliah: {
               not: id_kelas_kuliah,
            },
         }),
         id_periode,
         tanggal: { in: tanggal },
         jam_mulai: {
            waktu: {
               lt: slotSelesaiInput.waktu,
            },
         },
         jam_selesai: {
            waktu: {
               gt: slotMulaiInput.waktu,
            },
         },
         OR: [
            {
               kelas_kuliah: {
                  kelas_kuliah_dosen_pengajar: {
                     some: {
                        nip_dosen_pengajar: nipDosen,
                     },
                  },
               },
            },
            // Tanpa ruang (string kosong) tidak dicek bentrok ruangan; uuid kosong tidak valid di Prisma.
            ...(id_ruang_kuliah ? [{ id_ruang_kuliah }] : []),
         ],
      },
      select: {
         tanggal: true,
         sesi: true,
         id_ruang_kuliah: true,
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
         kelas_kuliah: {
            select: {
               nama: true,
               kelas_kuliah_dosen_pengajar: {
                  select: {
                     nip_dosen_pengajar: true,
                  },
               },
            },
         },
      },
      orderBy: {
         tanggal: "asc",
      },
   });

   const dosen: string[] = [];
   const ruangan: string[] = [];

   result.forEach((jadwal) => {
      const jam_mulai = jadwal.jam_mulai as unknown as { waktu: Date };
      const jam_selesai = jadwal.jam_selesai as unknown as { waktu: Date };
      const data = [
         `Tanggal ${dayjs(jadwal.tanggal).format("DD-MM-YYYY")}`,
         `Sesi ${jadwal.sesi}`,
         `Kelas ${jadwal.kelas_kuliah.nama}`,
         `Jam ${dayjs.utc(jam_mulai.waktu).format("HH:mm")} - ${dayjs.utc(jam_selesai.waktu).format("HH:mm")}`,
      ].join(" | ");

      if (jadwal.kelas_kuliah?.kelas_kuliah_dosen_pengajar?.some((d) => d.nip_dosen_pengajar === nipDosen)) {
         dosen.push(data);
      }

      if (jadwal.id_ruang_kuliah === id_ruang_kuliah) {
         ruangan.push(data);
      }
   });

   return {
      dosen,
      ruangan,
   };
};

export const checkBentrokJadwalPengganti = async (
   prisma: PrismaClient,
   id_jam_mulai: string,
   id_jam_selesai: string,
   tanggal: Date[],
   nipDosen: string,
   id_ruang_kuliah: string,
   id_periode: number,
   id?: string,
) => {
   if (!id_jam_mulai || !id_jam_selesai) {
      return {
         dosen: [],
         ruangan: [],
      };
   }

   const [slotMulaiInput, slotSelesaiInput] = await Promise.all([
      prisma.slot_waktu.findUniqueOrThrow({
         where: { id: id_jam_mulai },
         select: { waktu: true },
      }),
      prisma.slot_waktu.findUniqueOrThrow({
         where: { id: id_jam_selesai },
         select: { waktu: true },
      }),
   ]);

   const result = await prisma.kelas_kuliah_jadwal.findMany({
      where: {
         ...(id && {
            id: {
               not: id,
            },
         }),
         id_periode,
         tanggal: { in: tanggal },
         jam_mulai: {
            waktu: {
               lt: slotSelesaiInput.waktu,
            },
         },
         jam_selesai: {
            waktu: {
               gt: slotMulaiInput.waktu,
            },
         },
         OR: [
            {
               kelas_kuliah: {
                  kelas_kuliah_dosen_pengajar: {
                     some: {
                        nip_dosen_pengajar: nipDosen,
                     },
                  },
               },
            },
            // Tanpa ruang (string kosong) tidak dicek bentrok ruangan; uuid kosong tidak valid di Prisma.
            ...(id_ruang_kuliah ? [{ id_ruang_kuliah }] : []),
         ],
      },
      select: {
         tanggal: true,
         sesi: true,
         id_ruang_kuliah: true,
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
         kelas_kuliah: {
            select: {
               nama: true,
               kelas_kuliah_dosen_pengajar: {
                  select: {
                     nip_dosen_pengajar: true,
                  },
               },
            },
         },
      },
      orderBy: {
         tanggal: "asc",
      },
   });

   const dosen: string[] = [];
   const ruangan: string[] = [];

   result.forEach((jadwal) => {
      const jam_mulai = jadwal.jam_mulai as unknown as { waktu: Date };
      const jam_selesai = jadwal.jam_selesai as unknown as { waktu: Date };
      const data = [
         `Tanggal ${dayjs(jadwal.tanggal).format("DD-MM-YYYY")}`,
         `Sesi ${jadwal.sesi}`,
         `Kelas ${jadwal.kelas_kuliah.nama}`,
         `Jam ${dayjs.utc(jam_mulai.waktu).format("HH:mm")} - ${dayjs.utc(jam_selesai.waktu).format("HH:mm")}`,
      ].join(" | ");

      if (jadwal.kelas_kuliah?.kelas_kuliah_dosen_pengajar?.some((d) => d.nip_dosen_pengajar === nipDosen)) {
         dosen.push(data);
      }

      if (jadwal.id_ruang_kuliah === id_ruang_kuliah) {
         ruangan.push(data);
      }
   });

   return {
      dosen,
      ruangan,
   };
};

export const syncSebaranProdi = async (prisma: PrismaClient, payload: SebaranKelasPayload[]) => {
   return await Promise.all(
      payload.map((item) =>
         prisma.sebaran_kelas.upsert({
            where: {
               id_kelas_kuliah_id_program_studi: {
                  id_kelas_kuliah: item.id_kelas_kuliah,
                  id_program_studi: item.id_program_studi,
               },
            },
            create: { ...item, create_at: DateHelper.now() },
            update: { ...item, update_at: DateHelper.now() },
         }),
      ),
   );
};

export const getPengajaranDosenRepository = async (prisma: PrismaClient, nip_dosen: string, id_periode?: number) => {
   const result = await prisma.kelas_kuliah_dosen_pengajar.findMany({
      where: {
         nip_dosen_pengajar: nip_dosen,
         ...(id_periode && {
            kelas_kuliah: {
               id_periode,
            },
         }),
      },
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
                     ruang_kuliah: {
                        select: {
                           kode: true,
                        },
                     },
                  },
                  orderBy: {
                     tanggal: "asc",
                  },
               },
            },
         },
      },
   });

   const hariIndonesia = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

   return result.flatMap(({ kelas_kuliah }) => {
      const jadwalMap = new Map();

      for (const jadwal of kelas_kuliah.kelas_kuliah_jadwal) {
         const tanggal = new Date(jadwal.tanggal);

         const hari = hariIndonesia[tanggal.getUTCDay()];

         const formatJam = (value: string | Date) => {
            return new Date(value).toISOString().slice(11, 16);
         };

         const jam_mulai = jadwal.jam_mulai as unknown as { waktu: Date };
         const jam_selesai = jadwal.jam_selesai as unknown as { waktu: Date };
         const jamMulai = formatJam(jam_mulai.waktu);
         const jamSelesai = formatJam(jam_selesai.waktu);

         const key = `${hari}-${jamMulai}-${jamSelesai}`;

         if (!jadwalMap.has(key)) {
            jadwalMap.set(key, {
               kode_mk: kelas_kuliah.matakuliah.kode,
               nama_mk: kelas_kuliah.matakuliah.nama,
               sks: kelas_kuliah.matakuliah.sks,
               nama_kelas: kelas_kuliah.nama,
               hari,
               jam_mulai: jamMulai,
               jam_selesai: jamSelesai,
               kode_ruang: jadwal.ruang_kuliah?.kode,
            });
         }
      }

      return [...jadwalMap.values()];
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kelas_kuliah.findUnique({
      where: { id },
      select: {
         id: true,
         id_program_studi: true,
         id_matakuliah: true,
         id_periode: true,
         id_tahun_kurikulum: true,
         nama: true,
         id_sistem_kuliah: true,
         kapasitas: true,
         tanggal_mulai: true,
         tanggal_selesai: true,
         jumlah_pertemuan: true,
         id_lingkup_kelas: true,
         id_mode_kelas: true,
         is_mbkm: true,
         nama_kelas_mbkm: true,
         tanggal_tutup_mbkm: true,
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
         kelas_kuliah_dosen_pengajar: {
            select: {
               id_metode_pembelajaran: true,
               nip_dosen_pengajar: true,
               nama_dosen_pengajar: true,
            },
         },
         kelas_kuliah_jadwal: {
            take: 1,
            select: {
               id: true,
               id_jam_mulai: true,
               id_jam_selesai: true,
               id_ruang_kuliah: true,
               id_kelas_kuliah: true,
               id_jenis_pertemuan: true,
               sesi: true,
               tanggal: true,
               ruang_kuliah: {
                  select: {
                     kode: true,
                     nama: true,
                     fakultas: {
                        select: {
                           nama: true,
                        },
                     },
                     program_studi: {
                        select: {
                           nama: true,
                        },
                     },
                     kapasitas: true,
                     keterangan: true,
                  },
               },
            },
            orderBy: { tanggal: "asc" },
         },
         id_kurikulum_prodi: true,
         sebaran_kelas: {
            select: {
               id_program_studi: true,
            },
         },
      },
   });
};

export const deleteSebaranProdiRepository = async (prisma: PrismaClient, id_kelas_kuliah: string) => {
   return await prisma.sebaran_kelas.deleteMany({
      where: { id_kelas_kuliah },
   });
};

export const getDetailKelasRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kelas_kuliah.findUnique({
      where: { id },
      select: {
         periode: {
            select: {
               nama: true,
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
         tahun_kurikulum: {
            select: {
               tahun: true,
            },
         },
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
         nama: true,
         sistem_kuliah: {
            select: {
               nama: true,
            },
         },
         kapasitas: true,
         lingkup_kelas: {
            select: {
               nama: true,
            },
         },
         mode_kelas: {
            select: {
               nama: true,
            },
         },
         tanggal_mulai: true,
         tanggal_selesai: true,
         is_mbkm: true,
         jumlah_pertemuan: true,
         nama_kelas_mbkm: true,
         tanggal_tutup_mbkm: true,
         sebaran_kelas: {
            select: {
               program_studi: {
                  select: {
                     id_fakultas: true,
                     nama: true,
                     tingkat_pend: {
                        select: {
                           jenjang: true,
                        },
                     },
                     fakultas: {
                        select: {
                           nama: true,
                        },
                     },
                  },
               },
            },
         },
      },
   });
};

export const getDetailOverviewRepository = async (prisma: PrismaClient, id_kelas_kuliah: string) => {
   return await prisma.kelas_kuliah.findUnique({
      where: { id: id_kelas_kuliah },
      select: {
         id_matakuliah: true,
         id_program_studi: true,
         id_tahun_kurikulum: true,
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
         tahun_kurikulum: {
            select: {
               tahun: true,
            },
         },
         kapasitas: true,
         periode: {
            select: {
               id_periode: true,
               nama: true,
            },
         },
         nama: true,
         sistem_kuliah: {
            select: {
               nama: true,
            },
         },
         _count: {
            select: {
               krs_detail: true,
            },
         },
      },
   });
};

export const getDosenPengajarRepository = async (prisma: PrismaClient, id_kelas_kuliah: string) => {
   return await prisma.kelas_kuliah_dosen_pengajar.findMany({
      where: {
         id_kelas_kuliah,
      },
      select: {
         nip_dosen_pengajar: true,
         nama_dosen_pengajar: true,
         kelas_kuliah: {
            select: {
               jumlah_pertemuan: true,
               matakuliah: {
                  select: {
                     sks: true,
                  },
               },
            },
         },
         kelas_kuliah_jadwal: {
            select: {
               sesi: true,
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
            orderBy: {
               sesi: "asc",
            },
         },
      },
   });
};

export const getJadwalPerkuliahanRepository = async (prisma: PrismaClient, id_kelas_kuliah: string) => {
   return await prisma.kelas_kuliah_jadwal.findMany({
      where: {
         id_kelas_kuliah,
      },
      select: {
         id: true,
         sesi: true,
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
               kode: true,
               nama: true,
               keterangan: true,
            },
         },
         jenis_pertemuan: {
            select: {
               nama: true,
            },
         },
         kelas_kuliah_dosen_pengajar: {
            select: {
               nip_dosen_pengajar: true,
               nama_dosen_pengajar: true,
            },
         },
         status_jadwal: true,
      },
      orderBy: {
         sesi: "asc",
      },
   });
};

export const syncKontrakKuliahRepository = async (prisma: PrismaClient, payload: KontrakKuliahPayload) => {
   return await prisma.kontrak_kuliah.upsert({
      where: {
         id_kelas_kuliah: payload.id_kelas_kuliah,
      },
      create: { ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
   });
};

export const getKontrakKuliahRepository = async (prisma: PrismaClient, id_kelas_kuliah: string) => {
   return await prisma.kontrak_kuliah.findUnique({
      where: {
         id_kelas_kuliah,
      },
      select: {
         isi_kontrak: true,
         dokumen: true,
      },
   });
};

export const getDetailJadwalPerkuliahanRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kelas_kuliah_jadwal.findUnique({
      where: { id },
      select: {
         id: true,
         id_jam_mulai: true,
         id_jam_selesai: true,
         id_ruang_kuliah: true,
         ruang_kuliah: {
            select: {
               id: true,
               kode: true,
               nama: true,
               keterangan: true,
               fakultas: {
                  select: {
                     nama: true,
                  },
               },
               program_studi: {
                  select: {
                     nama: true,
                  },
               },
            },
         },
         id_kelas_kuliah: true,
         kelas_kuliah: {
            select: {
               id_periode: true,
               matakuliah_kurikulum: {
                  select: {
                     matakuliah: {
                        select: {
                           sks: true,
                        },
                     },
                  },
               },
            },
         },
         id_jenis_pertemuan: true,
         sesi: true,
         tanggal: true,
         id_kelas_kuliah_dosen_pengajar: true,
         kelas_kuliah_dosen_pengajar: {
            select: {
               id_metode_pembelajaran: true,
               nip_dosen_pengajar: true,
               nama_dosen_pengajar: true,
               status: true,
            },
         },
         status_jadwal: true,
         rencana_materi: true,
         realisasi_materi: true,
         id_periode: true,
      },
   });
};

export const getOptionsJadwalPerkuliahanRepository = async (prisma: PrismaClient) => {
   const [slot_waktu, ruang_kuliah] = await prisma.$transaction([
      prisma.slot_waktu.findMany({
         select: { id: true, waktu: true },
         orderBy: { id: "asc" },
      }),
      prisma.ruang_kuliah.findMany({
         select: {
            id: true,
            kode: true,
            nama: true,
            keterangan: true,
            fakultas: { select: { nama: true } },
            program_studi: { select: { nama: true } },
         },
         orderBy: { kode: "asc" },
      }),
   ]);

   return {
      slot_waktu: slot_waktu.map((item) => ({
         ...item,
         waktu: dayjs.utc(item.waktu).format("HH:mm"),
      })),
      ruang_kuliah,
   };
};

export const getDetailDosenPengajarRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.kelas_kuliah_dosen_pengajar.findUnique({
      where: { id },
      select: {
         nip_dosen_pengajar: true,
         id_metode_pembelajaran: true,
      },
   });
};

export const insertDosenPengajarRepository = async (prisma: PrismaClient, payload: KelasKuliahDosenPengajarPayload) => {
   return await prisma.kelas_kuliah_dosen_pengajar.create({
      data: payload,
      select: {
         id: true,
      },
   });
};

export const updateJadwalPerkuliahanRepository = async (prisma: PrismaClient, id: string, payload: KelasKuliahJadwalPayload) => {
   return await prisma.kelas_kuliah_jadwal.update({
      where: { id },
      data: payload,
   });
};

export const getPresensiKelasRepository = async (prisma: PrismaClient, id_kelas_kuliah: string) => {
   return await prisma.kelas_kuliah_jadwal.findMany({
      where: { id_kelas_kuliah },
      select: {
         id: true,
         id_kelas_kuliah: true,
         sesi: true,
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
         rencana_materi: true,
         realisasi_materi: true,
         kelas_kuliah_dosen_pengajar: {
            select: {
               nip_dosen_pengajar: true,
               nama_dosen_pengajar: true,
            },
         },
         ruang_kuliah: {
            select: {
               kode: true,
               nama: true,
               keterangan: true,
            },
         },
         kelas_kuliah: {
            select: {
               _count: {
                  select: {
                     krs_detail: true,
                  },
               },
            },
         },
      },
      orderBy: {
         sesi: "asc",
      },
   });
};

export const getKesanPerkuliahanRepository = async (prisma: PrismaClient, id_kelas_kuliah: string) => {
   return await prisma.kelas_kuliah_jadwal.findMany({
      where: {
         id_kelas_kuliah,
      },
      select: {
         sesi: true,
         tanggal: true,
         kelas_kuliah_dosen_pengajar: {
            select: {
               nip_dosen_pengajar: true,
               nama_dosen_pengajar: true,
            },
         },
         rencana_materi: true,
         realisasi_materi: true,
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
      orderBy: {
         sesi: "asc",
      },
   });
};

export const getNilaiPerkuliahanRepository = async (
   prisma: PrismaClient,
   params: {
      id_kelas_kuliah: string;
      id_periode: number;
      id_matakuliah: string;
      id_program_studi: string;
      id_tahun_kurikulum: string;
   },
) => {
   const [krs_detail, rencana_evaluasi, skala_nilai_kurikulum] = await Promise.all([
      prisma.krs_detail.findMany({
         where: {
            id_kelas_kuliah: params.id_kelas_kuliah,
            krs: {
               id_periode: params.id_periode,
            },
         },
         select: {
            id: true,
            id_krs: true,
            id_kelas_kuliah: true,
            krs: {
               select: {
                  riwayat_pendidikan: {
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
                              kurikulum_prodi: {
                                 where: {
                                    id_tahun_kurikulum: params.id_tahun_kurikulum,
                                 },
                                 select: {
                                    id_tahun_kurikulum: true,
                                    matakuliah_kurikulum: {
                                       where: {
                                          id_matakuliah: params.id_matakuliah,
                                       },
                                       select: {
                                          id_matakuliah: true,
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
                        },
                     },
                  },
               },
            },
            nilai_detail: true,
            nilai_angka: true,
            nilai_huruf: true,
         },
         orderBy: {
            krs: {
               riwayat_pendidikan: {
                  nim: "asc",
               },
            },
         },
      }),
      prisma.rencana_evaluasi.findMany({
         where: {
            id_matakuliah: params.id_matakuliah,
            id_tahun_kurikulum: params.id_tahun_kurikulum,
            id_periode: params.id_periode,
         },
         select: {
            id: true,
            bobot: true,
            id_unsur_nilai: true,
            unsur_nilai: {
               select: {
                  nama: true,
                  nama_singkat: true,
               },
            },
         },
         orderBy: {
            unsur_nilai: {
               nama_singkat: "asc",
            },
         },
      }),
      prisma.skala_nilai_kurikulum.findMany({
         where: {
            id_tahun_kurikulum: params.id_tahun_kurikulum,
            kurikulum_prodi: {
               id_program_studi: params.id_program_studi,
            },
         },
         select: {
            bobot: true,
            nilai_bawah: true,
            nilai_atas: true,
            skala_nilai: {
               select: {
                  grade: true,
               },
            },
         },
         orderBy: {
            bobot: "asc",
         },
      }),
   ]);

   return {
      krs_detail,
      rencana_evaluasi,
      skala_nilai_kurikulum,
   };
};

export const getPesertaKelasRepository = async (prisma: PrismaClient, id_kelas_kuliah: string) => {
   return await prisma.krs_detail.findMany({
      where: {
         id_kelas_kuliah,
      },
      select: {
         krs: {
            select: {
               status: true,
               riwayat_pendidikan: {
                  select: {
                     id: true,
                     nim: true,
                     id_periode_masuk: true,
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
                  },
               },
            },
         },
         kelas_kuliah: {
            select: {
               _count: {
                  select: {
                     kelas_kuliah_jadwal: true,
                  },
               },
            },
         },
      },
      orderBy: {
         krs: {
            riwayat_pendidikan: {
               nim: "asc",
            },
         },
      },
   });
};

export const syncPresensiKelasRepository = async (prisma: PrismaClient, payload: PresensiMahasiswaPayload[]) => {
   return await Promise.all(
      payload.map((item) =>
         prisma.presensi_mahasiswa.upsert({
            where: {
               id_riwayat_pendidikan_id_kelas_kuliah_jadwal: {
                  id_riwayat_pendidikan: item.id_riwayat_pendidikan,
                  id_kelas_kuliah_jadwal: item.id_kelas_kuliah_jadwal,
               },
            },
            create: { ...item, create_at: DateHelper.now() },
            update: { ...item, update_at: DateHelper.now() },
         }),
      ),
   );
};

const getOptionsForDownloadKelasKuliahRepository = async (prisma: PrismaClient) => {
   const queries = {
      program_studi: prisma.program_studi.findMany({
         select: {
            id: true,
            kode: true,
            kurikulum_prodi: {
               select: {
                  id: true,
                  id_tahun_kurikulum: true,
               },
            },
         },
      }),
      tahun_kurikulum: prisma.tahun_kurikulum.findMany({
         select: {
            id: true,
            tahun: true,
         },
      }),
      slot_waktu: prisma.slot_waktu.findMany({
         select: {
            id: true,
            waktu: true,
         },
      }),
   };

   const [program_studi, tahun_kurikulum, slot_waktu] = await Promise.all([
      queries.program_studi,
      queries.tahun_kurikulum,
      queries.slot_waktu,
   ]);

   return {
      program_studi,
      tahun_kurikulum,
      slot_waktu: slot_waktu.map((item) => ({
         ...item,
         waktu: dayjs(item.waktu).format("HH:mm"),
      })),
   };
};

const getDetailIDMatkulRepository = async (prisma: PrismaClient, kode: string[]) => {
   return await prisma.matakuliah.findMany({
      where: {
         kode: {
            in: kode,
         },
      },
      select: {
         id: true,
         kode: true,
      },
   });
};

const handleDownloadKelasKuliahRepository = async (prisma: PrismaClient, payload: KelasKuliahPayload[]) => {
   const idPeriodes = [...new Set(payload.map((p) => p.id_periode).filter(Boolean))];
   const idProdi = [...new Set(payload.map((p) => p.id_program_studi).filter(Boolean))];
   const idMatakuliah = [...new Set(payload.map((p) => p.id_matakuliah).filter(Boolean))];
   const idTahunKurikulum = [...new Set(payload.map((p) => p.id_tahun_kurikulum).filter(Boolean))];
   const idSistemKuliah = [...new Set(payload.map((p) => p.id_sistem_kuliah).filter(Boolean))];
   const idLingkupKelas = [...new Set(payload.map((p) => p.id_lingkup_kelas).filter(Boolean))];
   const idModeKelas = [...new Set(payload.map((p) => p.id_mode_kelas).filter(Boolean))];

   const [
      validPeriodes,
      validProgramStudi,
      validMatakuliah,
      validMatakuliahKurikulum,
      validTahunKurikulum,
      validSistemKuliah,
      validLingkupKelas,
      validModeKelas,
   ] = await Promise.all([
      prisma.periode.findMany({ where: { id_periode: { in: idPeriodes } }, select: { id_periode: true } }),
      prisma.program_studi.findMany({ where: { id: { in: idProdi } }, select: { id: true } }),
      prisma.matakuliah.findMany({ where: { id: { in: idMatakuliah } }, select: { id: true } }),
      prisma.matakuliah_kurikulum.findMany({
         where: {
            OR: payload.map((p) => ({
               id_program_studi: p.id_program_studi,
               id_matakuliah: p.id_matakuliah,
               id_kurikulum_prodi: p.id_kurikulum_prodi,
            })),
         },
         select: { id_program_studi: true, id_matakuliah: true, id_kurikulum_prodi: true },
      }),
      prisma.tahun_kurikulum.findMany({ where: { id: { in: idTahunKurikulum } }, select: { id: true } }),
      prisma.sistem_kuliah.findMany({ where: { id: { in: idSistemKuliah } }, select: { id: true } }),
      prisma.lingkup_kelas.findMany({ where: { id: { in: idLingkupKelas } }, select: { id: true } }),
      prisma.mode_kelas.findMany({ where: { id: { in: idModeKelas } }, select: { id: true } }),
   ]);

   const validPeriodeSet = new Set(validPeriodes.map((p) => Number(p.id_periode)));
   const validProdiSet = new Set(validProgramStudi.map((p) => p.id));
   const validMatakuliahSet = new Set(validMatakuliah.map((m) => m.id));
   const validMatakuliahKurikulumSet = new Set(
      validMatakuliahKurikulum.map((mk) => `${mk.id_program_studi}-${mk.id_matakuliah}-${mk.id_kurikulum_prodi}`),
   );
   const validTahunKurikulumSet = new Set(validTahunKurikulum.map((t) => t.id));
   const validSistemKuliahSet = new Set(validSistemKuliah.map((s) => s.id));
   const validLingkupKelasSet = new Set(validLingkupKelas.map((l) => l.id));
   const validModeKelasSet = new Set(validModeKelas.map((m) => m.id));

   const isValid = (p: KelasKuliahPayload) =>
      validPeriodeSet.has(Number(p.id_periode)) &&
      validProdiSet.has(p.id_program_studi) &&
      validMatakuliahSet.has(p.id_matakuliah) &&
      validMatakuliahKurikulumSet.has(`${p.id_program_studi}-${p.id_matakuliah}-${p.id_kurikulum_prodi}`) &&
      validTahunKurikulumSet.has(p.id_tahun_kurikulum) &&
      validSistemKuliahSet.has(p.id_sistem_kuliah) &&
      validLingkupKelasSet.has(p.id_lingkup_kelas) &&
      validModeKelasSet.has(p.id_mode_kelas);

   const validIndices = payload.map((p, i) => (isValid(p) ? i : -1)).filter((i) => i !== -1);
   const validPayload = validIndices.map((i) => payload[i]);

   if (validPayload.length === 0) return { count: 0, ids: [], validIndices: [] };

   const results = await Promise.all(
      validPayload.map((item) =>
         prisma.kelas_kuliah.upsert({
            where: {
               id_program_studi_id_matakuliah_id_periode_id_tahun_kurikulum_nama: {
                  id_program_studi: item.id_program_studi,
                  id_matakuliah: item.id_matakuliah,
                  id_periode: item.id_periode,
                  id_tahun_kurikulum: item.id_tahun_kurikulum,
                  nama: item.nama,
               },
            },
            create: { ...item, create_at: DateHelper.now() },
            update: { ...item, update_at: DateHelper.now() },
            select: {
               id: true,
            },
         }),
      ),
   );

   return { count: validPayload.length, ids: results.map((r) => r.id), validIndices };
};

const getIDRuangKuliahSyncRepository = async (prisma: PrismaClient, kode: string) => {
   return await prisma.ruang_kuliah.findUnique({
      where: {
         kode,
      },
      select: {
         id: true,
      },
   });
};

export const updateKRSDetailRepository = async (prisma: PrismaClient, payload: KrsDetailPayload[]) => {
   return await prisma.$transaction(
      payload.map((item) =>
         prisma.krs_detail.update({
            where: {
               id_krs_id_kelas_kuliah: {
                  id_krs: item.id_krs,
                  id_kelas_kuliah: item.id_kelas_kuliah,
               },
            },
            data: { ...item, nilai_detail: item.nilai_detail as Prisma.InputJsonValue, update_at: DateHelper.now() },
         }),
      ),
   );
};

export const getNilaiLulusKRSDetailRepository = async (
   prisma: PrismaClient,
   filter: { id_riwayat_pendidikan: string[]; id_periode: number },
) => {
   const data = await prisma.krs.findMany({
      where: {
         id_riwayat_pendidikan: {
            in: filter.id_riwayat_pendidikan,
         },
         id_periode: filter.id_periode,
         krs_detail: {
            some: {
               is_lulus: "LULUS",
            },
         },
      },
      select: {
         id_riwayat_pendidikan: true,
         krs_detail: {
            where: {
               is_lulus: "LULUS",
            },
            select: {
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
         },
      },
   });

   return data.map((item) => ({
      id_riwayat_pendidikan: item.id_riwayat_pendidikan,
      sks: item.krs_detail.reduce((total, detail) => total + (Number(detail.kelas_kuliah?.matakuliah?.sks) || 0), 0),
   }));
};

export const updateSKSLulusSemesterRepository = async (
   prisma: PrismaClient,
   payload: { id_riwayat_pendidikan: string; id_semester: number; sks_lulus: number }[],
) => {
   return await Promise.all(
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
