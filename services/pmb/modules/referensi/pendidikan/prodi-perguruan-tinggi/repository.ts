import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { AllProdiPayload } from "../../../../../types/all_prodi";

type ProdiDataPayload = Pick<
   AllProdiPayload,
   "kode_program_studi" | "nama_program_studi" | "status" | "id_jenjang_pendidikan" | "nama_jenjang_pendidikan"
>;

const selectFields = {
   id_prodi: true,
   kode_program_studi: true,
   nama_program_studi: true,
   status: true,
   id_jenjang_pendidikan: true,
   nama_jenjang_pendidikan: true,
   id_perguruan_tinggi: true,
   kode_perguruan_tinggi: true,
   nama_perguruan_tinggi: true,
} as const;

/** Pencarian berdasarkan kode/nama program studi atau nama perguruan tinggi (tidak peka huruf besar/kecil). */
const buildWhere = (search?: string): Prisma.all_prodiWhereInput => {
   if (!search) return {};

   return {
      OR: [
         { kode_program_studi: { contains: search, mode: "insensitive" } },
         { nama_program_studi: { contains: search, mode: "insensitive" } },
         { nama_perguruan_tinggi: { contains: search, mode: "insensitive" } },
      ],
   };
};

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: {
      take: number;
      skip: number;
      search?: string;
   },
) => {
   const where = buildWhere(filter.search);

   const [data, total] = await Promise.all([
      prisma.all_prodi.findMany({
         take: filter.take,
         skip: filter.skip,
         where,
         select: selectFields,
         orderBy: [{ nama_perguruan_tinggi: "asc" }, { nama_program_studi: "asc" }],
      }),
      prisma.all_prodi.count({ where }),
   ]);

   return { data, total };
};

export const updateRepository = async (prisma: PrismaClient, id_prodi: string, payload: ProdiDataPayload) => {
   return await prisma.all_prodi.update({
      where: { id_prodi },
      data: payload,
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_prodi: string) => {
   return await prisma.all_prodi.findUnique({
      where: { id_prodi },
      select: selectFields,
   });
};

/**
 * `all_prodi.id_jenjang_pendidikan` memakai kode jenjang PDDikti yang tersimpan di `jenjang_pend`
 * (20 = D1 … 41 = S3 Terapan), bukan `tingkat_pend`. Kode < 20 adalah jenjang sekolah dan
 * kode ≥ 90 adalah non formal/lainnya, sehingga tidak berlaku untuk program studi.
 */
const jenjangPerguruanTinggi = { gte: 20, lt: 90 };

export const getJenjangPendRepository = async (prisma: PrismaClient, id: number) => {
   return await prisma.jenjang_pend.findFirst({
      where: { id: { equals: id, ...jenjangPerguruanTinggi } },
      select: { id: true, nama: true },
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const jenjang_pend = await prisma.jenjang_pend.findMany({
      where: { id: jenjangPerguruanTinggi },
      orderBy: { id: "asc" },
      select: { id: true, nama: true },
   });

   return { jenjang_pend };
};
