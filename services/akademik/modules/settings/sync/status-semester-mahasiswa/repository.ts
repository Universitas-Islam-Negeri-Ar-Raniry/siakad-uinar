import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DosenPembimbingPayload } from "../../../../../types/dosen_pembimbing";
import { PembimbingAkademikPayload } from "../../../../../types/pembimbing_akademik";
import { PeriodeBimbinganPayload } from "../../../../../types/periode_bimbingan";
import { StatusSemesterPayload } from "../../../../../types/status_semester";

export const getBatchMahasiswaStatusSemesterRepository = async (prisma: PrismaClient, lastId: string, limit: number) => {
   return await prisma.riwayat_pendidikan.findMany({
      take: limit,
      where: {
         ...(lastId && {
            id: {
               gt: lastId,
            },
         }),
      },
      orderBy: {
         id: "asc",
      },
      select: {
         id: true,
         nim: true,
      },
   });
};

export const getValidReferencesRepository = async (prisma: PrismaClient) => {
   const [statusMahasiswa, periode, pembiayaan] = await Promise.all([
      prisma.status_mahasiswa.findMany({ select: { id: true } }),
      prisma.periode.findMany({ select: { id_periode: true } }),
      prisma.pembiayaan.findMany({ select: { id: true } }),
   ]);

   return {
      validStatusMahasiswa: new Set(statusMahasiswa.map((item) => item.id)),
      validPeriode: new Set(periode.map((item) => Number(item.id_periode))),
      validPembiayaan: new Set(pembiayaan.map((item) => item.id)),
   };
};

export const syncStatusSemesterMahasiswaRepository = async (prisma: PrismaClient, payload: StatusSemesterPayload[]) => {
   return await prisma.status_semester.createMany({
      data: payload,
      skipDuplicates: true,
   });
};

export const getTotalRiwayatPendidikanRepository = async (prisma: PrismaClient) => {
   return await prisma.riwayat_pendidikan.count();
};

export const syncDosenPembimbingRepository = async (prisma: PrismaClient, payload: DosenPembimbingPayload[]) => {
   return await prisma.dosen_pembimbing.createMany({
      data: payload,
      skipDuplicates: true,
   });
};

export const getLastInsertDosenPembimbingRepository = async (prisma: PrismaClient, nip: string[]) => {
   return await prisma.dosen_pembimbing.findMany({
      where: {
         nip: {
            in: nip,
         },
      },
      select: {
         id: true,
         nip: true,
      },
   });
};

export const syncPeriodeDosenPembimbingRepository = async (prisma: PrismaClient, payload: PeriodeBimbinganPayload[]) => {
   return await prisma.periode_bimbingan.createMany({
      data: payload,
      skipDuplicates: true,
   });
};

export const getLastInsertPeriodeBimbinganRepository = async (prisma: PrismaClient, id_dosen_pembimbing: string[]) => {
   return await prisma.periode_bimbingan.findMany({
      where: {
         id_dosen_pembimbing: {
            in: id_dosen_pembimbing,
         },
      },
      select: {
         id: true,
         id_periode: true,
      },
   });
};

export const syncPembimbingAkademikRepository = async (prisma: PrismaClient, payload: PembimbingAkademikPayload[]) => {
   return await prisma.pembimbing_akademik.createMany({
      data: payload,
      skipDuplicates: true,
   });
};
