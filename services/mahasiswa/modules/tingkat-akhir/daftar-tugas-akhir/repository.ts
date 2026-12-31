import { PrismaClient } from "../../../../../generated/prisma/client";

/** Null bila NIM tidak terdaftar; mahasiswa yang belum punya tugas akhir mendapat daftar kosong. */
export const getTugasAkhirRepository = async (prisma: PrismaClient, nim: string) => {
   return await prisma.riwayat_pendidikan.findUnique({
      where: {
         nim,
      },
      select: {
         tugas_akhir: {
            orderBy: [{ tanggal_mulai: "desc" }, { id: "asc" }],
            select: {
               id: true,
               judul: true,
               judul_en: true,
               topik: true,
               topik_en: true,
               abstrak: true,
               status: true,
               tanggal_pengajuan: true,
               tanggal_mulai: true,
               tanggal_selesai: true,
               nomor_sk: true,
               tanggal_sk: true,
               link_berkas_tugas_akhir: true,
               id_tahap_aturan_tugas_akhir: true,
               periode_mulai: {
                  select: {
                     nama: true,
                  },
               },
               periode_selesai: {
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
                     tahap_aturan_tugas_akhir: {
                        orderBy: { urutan: "asc" },
                        select: {
                           id: true,
                           tahap_tugas_akhir: {
                              select: {
                                 nama: true,
                              },
                           },
                        },
                     },
                  },
               },
               tahap_aturan_tugas_akhir: {
                  select: {
                     tahap_tugas_akhir: {
                        select: {
                           nama: true,
                        },
                     },
                  },
               },
               dosen_pembimbing_ta: {
                  orderBy: { pembimbing_ke: "asc" },
                  select: {
                     id: true,
                     nip: true,
                     nama: true,
                     pembimbing_ke: true,
                  },
               },
               jadwal_ujian_ta: {
                  orderBy: [{ tanggal_ujian: "asc" }, { id: "asc" }],
                  select: {
                     id: true,
                     tanggal_ujian: true,
                     jenis_ruangan: true,
                     mengulang: true,
                     url_ujian: true,
                     ruang_kuliah: {
                        select: {
                           kode: true,
                           nama: true,
                        },
                     },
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
                     tahap_aturan_tugas_akhir: {
                        select: {
                           tahap_tugas_akhir: {
                              select: {
                                 nama: true,
                              },
                           },
                        },
                     },
                     dosen_penguji_ta: {
                        orderBy: { penguji_ke: "asc" },
                        select: {
                           id: true,
                           nip: true,
                           nama: true,
                           penguji_ke: true,
                        },
                     },
                  },
               },
            },
         },
      },
   });
};

export type TugasAkhirMahasiswa = NonNullable<Awaited<ReturnType<typeof getTugasAkhirRepository>>>["tugas_akhir"][number];
