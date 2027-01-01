import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { saringProdi } from "../../../../middleware/akses-operator";
import { DateHelper } from "../../../../common/date";
import { PembimbingProposalPayload } from "../../../../../types/pembimbing_proposal";
import { StatusProposalTugasAkhir } from "../../../../../types/status_proposal_tugas_akhir";
import { ProposalTugasAkhirPayload } from "../../../../../types/proposal_tugas_akhir";

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
      search?: string;
      status?: StatusProposalTugasAkhir;
      cakupan?: string[];
   },
) => {
   const pencarian = { contains: filter.search, mode: "insensitive" as const };
   const where: Prisma.proposal_tugas_akhirWhereInput = {
      ...(filter.cakupan && { riwayat_pendidikan: saringProdi(filter.cakupan) }),
      ...(filter.status && { status: filter.status }),
      ...(filter.search && {
         OR: [
            { judul: pencarian },
            { topik: pencarian },
            { riwayat_pendidikan: { nim: pencarian } },
            { riwayat_pendidikan: { mahasiswa: { nama_mahasiswa: pencarian } } },
         ],
      }),
   };

   const queries = {
      data: prisma.proposal_tugas_akhir.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         // DIAJUKAN adalah nilai enum terakhir, jadi urutan menurun menaruh yang menunggu keputusan paling atas.
         orderBy: [{ status: { sort: "desc", nulls: "last" } }, { tanggal_pengajuan: "desc" }, { id: "asc" }],
         select: {
            id: true,
            judul: true,
            topik: true,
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
               },
            },
            status: true,
            tanggal_pengajuan: true,
         },
      }),
      total: prisma.proposal_tugas_akhir.count({ where }),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const submitRepository = async (prisma: PrismaClient, payload: ProposalTugasAkhirPayload) => {
   return await prisma.proposal_tugas_akhir.upsert({
      where: { id_riwayat_pendidikan: payload.id_riwayat_pendidikan },
      create: { ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
   });
};

export const getUntukDiubahRepository = async (prisma: PrismaClient, id_proposal_tugas_akhir: string) => {
   return await prisma.proposal_tugas_akhir.findUnique({
      where: { id: id_proposal_tugas_akhir },
      select: {
         status: true,
         update_at: true,
         riwayat_pendidikan: {
            select: {
               tugas_akhir: { take: 1, select: { id: true } },
            },
         },
      },
   });
};

/** Menyimpan hanya bila status dan waktu perubahannya masih sama dengan yang dibaca; false bila sudah berubah. */
export const updateRepository = async (
   prisma: PrismaClient,
   awal: { id: string; status: StatusProposalTugasAkhir | null; update_at: Date | null },
   data: Prisma.proposal_tugas_akhirUpdateManyMutationInput,
): Promise<boolean> => {
   const { count } = await prisma.proposal_tugas_akhir.updateMany({
      where: {
         id: awal.id,
         status: awal.status,
         // Kolomnya berpresisi mikrodetik, sedangkan Date hanya milidetik.
         update_at: awal.update_at && { gte: awal.update_at, lt: new Date(awal.update_at.getTime() + 1) },
      },
      data: { ...data, update_at: DateHelper.now() },
   });

   return count > 0;
};

/** Hanya proposal yang masih menunggu yang bisa diputuskan; false bila sudah diputuskan atau tidak ada. */
export const putuskanProposalRepository = async (
   prisma: PrismaClient,
   id_proposal_tugas_akhir: string,
   data: Pick<ProposalTugasAkhirPayload, "status" | "catatan" | "user_modified">,
): Promise<boolean> => {
   const { count } = await prisma.proposal_tugas_akhir.updateMany({
      where: { id: id_proposal_tugas_akhir, status: "DIAJUKAN" },
      data: { ...data, update_at: DateHelper.now() },
   });

   return count > 0;
};

export const getCariMahasiswaRepository = async (prisma: PrismaClient, search: string, cakupan?: string[]) => {
   return await prisma.riwayat_pendidikan.findMany({
      take: 10,
      where: {
         ...saringProdi(cakupan),
         proposal_tugas_akhir: null,
         ...(search && {
            OR: [
               {
                  nim: {
                     contains: search,
                     mode: "insensitive",
                  },
               },
               {
                  mahasiswa: {
                     nama_mahasiswa: {
                        contains: search,
                        mode: "insensitive",
                     },
                  },
               },
            ],
         }),
      },
      orderBy: { nim: "asc" },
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
      },
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_proposal_tugas_akhir: string) => {
   return await prisma.proposal_tugas_akhir.delete({
      where: { id: id_proposal_tugas_akhir },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_proposal_tugas_akhir: string) => {
   const data = await prisma.proposal_tugas_akhir.findUnique({
      where: { id: id_proposal_tugas_akhir },
      select: {
         id: true,
         id_riwayat_pendidikan: true,
         update_at: true,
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
                     id: true,
                     nama: true,
                     tingkat_pend: {
                        select: {
                           jenjang: true,
                        },
                     },
                     informasi_akademik_program_studi: {
                        select: {
                           jenis_aktivitas_mahasiswa: {
                              select: {
                                 id: true,
                                 nama: true,
                              },
                           },
                        },
                     },
                  },
               },
               status_semester: {
                  select: {
                     sks_lulus: true,
                  },
               },
            },
         },
         tanggal_pengajuan: true,
         topik: true,
         topik_en: true,
         judul: true,
         judul_en: true,
         status: true,
         catatan: true,
         abstrak: true,
      },
   });

   return {
      ...data,
      riwayat_pendidikan: {
         ...data?.riwayat_pendidikan,
         sks_lulus: data?.riwayat_pendidikan.status_semester.reduce((total, item) => total + (Number(item.sks_lulus) || 0), 0) ?? 0,
      },
   };
};

export const createBimbinganProposalRepository = async (prisma: PrismaClient, payload: PembimbingProposalPayload[]) => {
   return await prisma.pembimbing_proposal.createMany({
      data: payload,
      skipDuplicates: true,
   });
};

export const getBimbinganProposalRepository = async (prisma: PrismaClient, id_proposal_tugas_akhir: string) => {
   return await prisma.pembimbing_proposal.findMany({
      orderBy: {
         pembiming_ke: "asc",
      },
      where: {
         id_proposal_tugas_akhir,
      },
      select: {
         id: true,
         nip_dosen: true,
         nama_dosen: true,
         pembiming_ke: true,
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

export const getSyaratUjianRepository = async (
   prisma: PrismaClient,
   filter: {
      id_periode: number;
      id_program_studi: string;
      id_jenis_aktivitas_mahasiswa: number;
   },
) => {
   return await prisma.aturan_proposal.findUnique({
      where: {
         id_periode_id_program_studi_id_jenis_aktivitas_mahasiswa: {
            id_periode: filter.id_periode,
            id_program_studi: filter.id_program_studi,
            id_jenis_aktivitas_mahasiswa: filter.id_jenis_aktivitas_mahasiswa,
         },
      },
      select: {
         tahap_aturan_proposal: {
            select: {
               id: true,
               id_tahap_proposal: true,
               tahap_proposal: {
                  select: {
                     nama: true,
                  },
               },
            },
         },
         syarat_proposal: {
            where: {
               aktif: "IYA",
            },
            select: {
               id: true,
               id_tahap_aturan_proposal: true,
               referensi_tugas_akhir: {
                  select: {
                     nama: true,
                  },
               },
               keterangan: true,
               upload_berkas: true,
               jumlah_dokumen: true,
            },
         },
      },
   });
};
