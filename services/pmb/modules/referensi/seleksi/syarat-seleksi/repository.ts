import { Prisma, PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../helpers/date";
import { SyaratSeleksiPayload } from "../../../../../types/syarat_seleksi";

type SyaratSeleksiDataPayload = Pick<
   SyaratSeleksiPayload,
   "kode" | "nama" | "poin" | "tipe_syarat" | "id_kelompok_syarat" | "user_modified"
>;

export type DetailInput = {
   id?: string;
   nama: string;
   poin: number;
};

type TemplatePayload = {
   file_template: string;
   link_file_template: string;
   user_modified?: string;
};

const selectFields = {
   id: true,
   kode: true,
   nama: true,
   poin: true,
   tipe_syarat: true,
   file_template: true,
   link_file_template: true,
   id_kelompok_syarat: true,
} as const;

/**
 * `syarat_seleksi.id_kelompok_syarat` belum memiliki relasi Prisma, sehingga nama
 * kelompok diambil dengan satu query terpisah untuk seluruh id yang dibutuhkan.
 */
const getKelompokSyaratMap = async (prisma: PrismaClient, ids: Array<string | null>) => {
   const uniqueIds = [...new Set(ids.filter((id): id is string => Boolean(id)))];

   if (uniqueIds.length === 0) {
      return new Map<string, { id: string; nama: string }>();
   }

   const rows = await prisma.kelompok_syarat.findMany({
      where: { id: { in: uniqueIds } },
      select: { id: true, nama: true },
   });

   return new Map(rows.map((row) => [row.id, row]));
};

const selectDetailFields = {
   id: true,
   nama: true,
   poin: true,
} as const;

type DetailRow = Prisma.detail_syarat_seleksiGetPayload<{ select: typeof selectDetailFields }>;

/** Detail seluruh syarat pada satu halaman tabel, diambil dalam satu query (hindari N+1). */
const getDetailMap = async (prisma: PrismaClient, ids: string[]) => {
   const map = new Map<string, DetailRow[]>();

   if (ids.length === 0) return map;

   const rows = await prisma.detail_syarat_seleksi.findMany({
      where: { id_syarat_seleksi: { in: ids } },
      select: { ...selectDetailFields, id_syarat_seleksi: true },
      orderBy: [{ create_at: "asc" }, { nama: "asc" }],
   });

   for (const { id_syarat_seleksi, ...item } of rows) {
      if (!id_syarat_seleksi) continue;
      const list = map.get(id_syarat_seleksi) ?? [];
      list.push(item);
      map.set(id_syarat_seleksi, list);
   }

   return map;
};

const buildWhere = (search?: string): Prisma.syarat_seleksiWhereInput => {
   if (!search) return {};

   return {
      OR: [{ kode: { contains: search, mode: "insensitive" } }, { nama: { contains: search, mode: "insensitive" } }],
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

   const [rows, total] = await Promise.all([
      prisma.syarat_seleksi.findMany({
         where,
         take: filter.take,
         skip: filter.skip,
         select: selectFields,
         orderBy: { kode: "asc" },
      }),
      prisma.syarat_seleksi.count({ where }),
   ]);

   const [kelompokMap, detailMap] = await Promise.all([
      getKelompokSyaratMap(
         prisma,
         rows.map((row) => row.id_kelompok_syarat),
      ),
      getDetailMap(
         prisma,
         rows.map((row) => row.id),
      ),
   ]);

   const data = rows.map((row) => ({
      ...row,
      kelompok_syarat: row.id_kelompok_syarat ? (kelompokMap.get(row.id_kelompok_syarat) ?? null) : null,
      detail: detailMap.get(row.id) ?? [],
   }));

   return { data, total };
};

export const createRepository = async (prisma: PrismaClient, payload: SyaratSeleksiDataPayload, detail: DetailInput[]) => {
   return await prisma.$transaction(async (tx) => {
      const now = DateHelper.now();

      const syarat = await tx.syarat_seleksi.create({
         data: { ...payload, create_at: now },
      });

      if (detail.length > 0) {
         await tx.detail_syarat_seleksi.createMany({
            data: detail.map((item) => ({
               id_syarat_seleksi: syarat.id,
               nama: item.nama,
               poin: item.poin,
               create_at: now,
               user_modified: payload.user_modified,
            })),
         });
      }

      return syarat;
   });
};

/**
 * Detail disinkronkan terhadap daftar yang dikirim:
 * - item dengan `id` diperbarui (hanya bila milik syarat ini),
 * - item tanpa `id` ditambahkan,
 * - detail lama yang tidak ada di daftar dihapus.
 */
export const updateRepository = async (
   prisma: PrismaClient,
   id_syarat_seleksi: string,
   payload: SyaratSeleksiDataPayload,
   detail: DetailInput[],
) => {
   return await prisma.$transaction(async (tx) => {
      const now = DateHelper.now();

      const syarat = await tx.syarat_seleksi.update({
         where: { id: id_syarat_seleksi },
         data: { ...payload, update_at: now },
      });

      const keepIds = detail.flatMap((item) => (item.id ? [item.id] : []));

      await tx.detail_syarat_seleksi.deleteMany({
         where: { id_syarat_seleksi, id: { notIn: keepIds } },
      });

      await Promise.all(
         detail.flatMap((item) =>
            item.id
               ? [
                    tx.detail_syarat_seleksi.updateMany({
                       where: { id: item.id, id_syarat_seleksi },
                       data: { nama: item.nama, poin: item.poin, update_at: now, user_modified: payload.user_modified },
                    }),
                 ]
               : [],
         ),
      );

      const newItems = detail.filter((item) => !item.id);

      if (newItems.length > 0) {
         await tx.detail_syarat_seleksi.createMany({
            data: newItems.map((item) => ({
               id_syarat_seleksi,
               nama: item.nama,
               poin: item.poin,
               create_at: now,
               user_modified: payload.user_modified,
            })),
         });
      }

      return syarat;
   });
};

export const deleteRepository = async (prisma: PrismaClient, id_syarat_seleksi: string) => {
   return await prisma.$transaction(async (tx) => {
      await tx.detail_syarat_seleksi.deleteMany({
         where: { id_syarat_seleksi },
      });

      return await tx.syarat_seleksi.delete({
         where: { id: id_syarat_seleksi },
         select: { link_file_template: true },
      });
   });
};

export const getDetailRepository = async (prisma: PrismaClient, id_syarat_seleksi: string) => {
   const [syarat, detail] = await Promise.all([
      prisma.syarat_seleksi.findUnique({
         where: { id: id_syarat_seleksi },
         select: selectFields,
      }),
      prisma.detail_syarat_seleksi.findMany({
         where: { id_syarat_seleksi },
         select: selectDetailFields,
         orderBy: [{ create_at: "asc" }, { nama: "asc" }],
      }),
   ]);

   if (!syarat) return null;

   const kelompokMap = await getKelompokSyaratMap(prisma, [syarat.id_kelompok_syarat]);

   return {
      ...syarat,
      kelompok_syarat: syarat.id_kelompok_syarat ? (kelompokMap.get(syarat.id_kelompok_syarat) ?? null) : null,
      detail,
   };
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const kelompok_syarat = await prisma.kelompok_syarat.findMany({
      orderBy: { nama: "asc" },
      select: { id: true, nama: true },
   });

   return { kelompok_syarat };
};

export const getTemplateRepository = async (prisma: PrismaClient, id_syarat_seleksi: string) => {
   return await prisma.syarat_seleksi.findUnique({
      where: { id: id_syarat_seleksi },
      select: { id: true, link_file_template: true },
   });
};

export const uploadTemplateRepository = async (prisma: PrismaClient, id_syarat_seleksi: string, payload: TemplatePayload) => {
   return await prisma.syarat_seleksi.update({
      where: { id: id_syarat_seleksi },
      data: { ...payload, update_at: DateHelper.now() },
   });
};
