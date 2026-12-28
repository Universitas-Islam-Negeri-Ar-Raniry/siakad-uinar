import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";

const selectFields = {
   id: true,
   kode: true,
   nama: true,
   nama_singkat: true,
   gelar: true,
   gelar_singkat: true,
   status: true,
   status_spmb: true,
   tingkat_pend: { select: { jenjang: true } },
   fakultas: { select: { id: true, nama: true, nama_singkat: true } },
   akreditasi_program_studi: { select: { akreditasi: { select: { nama: true } } } },
   informasi_program_studi: {
      select: { deskripsi: true, visi: true, misi: true, prospek_karier: true },
   },
   kontak_program_studi: { select: { email: true, telepon: true } },
} satisfies Prisma.program_studiSelect;

export type ProdiPublikRow = Prisma.program_studiGetPayload<{ select: typeof selectFields }>;

export const getAllProdiRepository = async (prisma: PrismaClient): Promise<ProdiPublikRow[]> =>
   await prisma.program_studi.findMany({
      where: { status: "AKTIF", status_spmb: "AKTIF" },
      select: selectFields,
      orderBy: [{ fakultas: { nama: "asc" } }, { nama: "asc" }],
   });

export const getDetailProdiRepository = async (prisma: PrismaClient, id: string): Promise<ProdiPublikRow | null> =>
   await prisma.program_studi.findFirst({
      where: { id, status: "AKTIF", status_spmb: "AKTIF" },
      select: selectFields,
   });
