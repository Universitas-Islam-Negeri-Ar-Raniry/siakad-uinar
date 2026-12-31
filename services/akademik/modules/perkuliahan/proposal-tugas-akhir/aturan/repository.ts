import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { AturanProposalPayload } from "../../../../../types/aturan_proposal";
import { SyaratProposalPayload } from "../../../../../types/syarat_proposal";
import { TahapAturanProposalPayload } from "../../../../../types/tahap_aturan_proposal";

export const getAllRepository = async (prisma: PrismaClient, filter: { take: number; skip: number }) => {
   const queries = {
      data: prisma.aturan_proposal.findMany({
         take: filter.take,
         skip: filter.skip,
         select: {
            id: true,
            minimal_sks_lulus: true,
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
            jenis_aktivitas_mahasiswa: {
               select: {
                  nama: true,
               },
            },
            _count: {
               select: {
                  tahap_aturan_proposal: true,
               },
            },
         },
      }),
      total: prisma.aturan_proposal.count(),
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
      periode: prisma.periode.findFirst({
         where: {
            status: "AKTIF",
         },
         select: {
            id_periode: true,
            nama: true,
         },
      }),
      jenis_aktivitas_mahasiswa: prisma.jenis_aktivitas_mahasiswa.findMany({
         orderBy: {
            nama: "asc",
         },
         select: {
            id: true,
            nama: true,
         },
      }),
      program_studi: prisma.program_studi.findMany({
         orderBy: [
            {
               tingkat_pend: {
                  jenjang: "asc",
               },
            },
            {
               nama: "asc",
            },
         ],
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
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const createAturanProposalRepository = async (prisma: PrismaClient, payload: AturanProposalPayload) => {
   return await prisma.$transaction(async (tx) => {
      await tx.aturan_proposal.create({
         data: { ...payload, create_at: DateHelper.now() },
      });

      await tx.informasi_akademik_program_studi.upsert({
         where: { id_program_studi: payload.id_program_studi },
         create: {
            id_program_studi: payload.id_program_studi,
            id_jenis_aktivitas_mahasiswa: payload.id_jenis_aktivitas_mahasiswa,
         },
         update: {
            id_program_studi: payload.id_program_studi,
            id_jenis_aktivitas_mahasiswa: payload.id_jenis_aktivitas_mahasiswa,
         },
      });
   });
};

export const updateAturanProposalRepository = async (prisma: PrismaClient, id: string, payload: AturanProposalPayload) => {
   return await prisma.$transaction(async (tx) => {
      await tx.aturan_proposal.update({
         where: { id },
         data: { ...payload, update_at: DateHelper.now() },
      });

      await tx.informasi_akademik_program_studi.upsert({
         where: { id_program_studi: payload.id_program_studi },
         create: {
            id_program_studi: payload.id_program_studi,
            id_jenis_aktivitas_mahasiswa: payload.id_jenis_aktivitas_mahasiswa,
         },
         update: {
            id_program_studi: payload.id_program_studi,
            id_jenis_aktivitas_mahasiswa: payload.id_jenis_aktivitas_mahasiswa,
         },
      });
   });
};

export const deleteAturanProposalRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.aturan_proposal.delete({
      where: { id },
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.aturan_proposal.findUnique({
      where: {
         id,
      },
      select: {
         id: true,
         minimal_sks_lulus: true,
         id_jenis_aktivitas_mahasiswa: true,
         jenis_aktivitas_mahasiswa: {
            select: {
               nama: true,
            },
         },
         id_program_studi: true,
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
         id_periode: true,
         periode: {
            select: {
               nama: true,
            },
         },
         _count: {
            select: {
               tahap_aturan_proposal: true,
            },
         },
      },
   });
};

export const createDetailTahapRepository = async (prisma: PrismaClient, payload: TahapAturanProposalPayload) => {
   return await prisma.tahap_aturan_proposal.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateDetailTahapRepository = async (prisma: PrismaClient, id: string, payload: TahapAturanProposalPayload) => {
   return await prisma.tahap_aturan_proposal.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const getOptionsDetailTahapRepository = async (prisma: PrismaClient) => {
   const queries = {
      tahap_proposal: prisma.tahap_proposal.findMany({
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

export const getTahapAturanProposalRepository = async (prisma: PrismaClient, id_aturan_proposal: string) => {
   return await prisma.tahap_aturan_proposal.findMany({
      where: { id_aturan_proposal },
      select: {
         id: true,
         ujian: true,
         tahap_proposal: {
            select: {
               nama: true,
            },
         },
      },
   });
};

export const deleteTahapAturanProposalRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.tahap_aturan_proposal.delete({
      where: { id },
   });
};

export const getDetailTahapAturanProposalRepository = async (
   prisma: PrismaClient,
   id_aturan_proposal: string,
   id_tahap_aturan_proposal: string,
) => {
   return await prisma.tahap_aturan_proposal.findFirst({
      where: {
         id_aturan_proposal,
         id: id_tahap_aturan_proposal,
      },
      select: {
         id: true,
         id_aturan_proposal: true,
         id_tahap_proposal: true,
         ujian: true,
      },
   });
};

export const getOptionsSyaratProposalRepository = async (prisma: PrismaClient, id_aturan_proposal: string) => {
   const queries = {
      tahap_aturan_proposal: prisma.tahap_aturan_proposal.findMany({
         orderBy: {
            id: "asc",
         },
         where: {
            id_aturan_proposal,
         },
         select: {
            id: true,
            tahap_proposal: {
               select: {
                  nama: true,
               },
            },
         },
      }),
      referensi_tugas_akhir: prisma.referensi_tugas_akhir.findMany({
         orderBy: {
            nama: "asc",
         },
         where: {
            aktif: "IYA",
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

export const createSyaratProposalRepository = async (prisma: PrismaClient, payload: SyaratProposalPayload) => {
   return await prisma.syarat_proposal.create({
      data: { ...payload, create_at: DateHelper.now() },
   });
};

export const updateSyaratProposalRepository = async (prisma: PrismaClient, id: string, payload: SyaratProposalPayload) => {
   return await prisma.syarat_proposal.update({
      where: { id },
      data: { ...payload, update_at: DateHelper.now() },
   });
};

export const deleteSyaratProposalRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.syarat_proposal.delete({
      where: { id },
   });
};

export const getSyaratProposalRepository = async (prisma: PrismaClient, id_aturan_proposal: string) => {
   return await prisma.syarat_proposal.findMany({
      where: {
         id_aturan_proposal,
      },
      orderBy: {
         id: "asc",
      },
      select: {
         id: true,
         id_aturan_proposal: true,
         id_referensi_tugas_akhir: true,
         keterangan: true,
         upload_berkas: true,
         aktif: true,
         jumlah_dokumen: true,
         referensi_tugas_akhir: {
            select: {
               nama: true,
            },
         },
         id_tahap_aturan_proposal: true,
      },
   });
};

export const getDetailSyaratProposalRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.syarat_proposal.findUnique({
      where: { id },
      select: {
         id: true,
         id_aturan_proposal: true,
         id_referensi_tugas_akhir: true,
         id_tahap_aturan_proposal: true,
         keterangan: true,
         jumlah_dokumen: true,
         upload_berkas: true,
         aktif: true,
      },
   });
};
