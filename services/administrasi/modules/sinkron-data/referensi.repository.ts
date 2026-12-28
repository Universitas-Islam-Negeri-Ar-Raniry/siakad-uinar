import type { Prisma, PrismaClient } from "../../../../generated/prisma/client";
import type { Referensi, TabelReferensi, Wilayah } from "./referensi";

const PER_TULIS = 5000;

/** Bagian yang sama dari semua tabel referensi; union delegate Prisma tidak bisa dipanggil langsung. */
type DelegasiReferensi = {
   findMany: (args: { select: { id: true; nama: true } }) => Promise<{ id: string | number; nama: string | null }[]>;
   createMany: (args: { data: Referensi[]; skipDuplicates: true }) => Prisma.PrismaPromise<unknown>;
   update: (args: { where: { id: string | number }; data: { nama: string }; select: { id: true } }) => Prisma.PrismaPromise<unknown>;
};

const potong = <T>(isi: T[]) =>
   Array.from({ length: Math.ceil(isi.length / PER_TULIS) }, (_, i) => isi.slice(i * PER_TULIS, (i + 1) * PER_TULIS));

/** Menambah ID yang belum ada dan menimpa nama yang berbeda; mengembalikan jumlah keduanya. Tidak ada yang dihapus. */
export const simpanReferensiRepository = async (prisma: PrismaClient, tabel: TabelReferensi, data: Referensi[]) => {
   const model = prisma[tabel] as unknown as DelegasiReferensi;
   const lama = new Map((await model.findMany({ select: { id: true, nama: true } })).map((item) => [item.id, item.nama]));
   const baru = data.filter((item) => !lama.has(item.id));
   const berubah = data.filter((item) => lama.has(item.id) && item.nama !== "" && lama.get(item.id) !== item.nama);

   if (baru.length === 0 && berubah.length === 0) return 0;

   await prisma.$transaction([
      ...potong(baru).map((isi) => model.createMany({ data: isi, skipDuplicates: true })),
      ...berubah.map(({ id, nama }) => model.update({ where: { id }, data: { nama }, select: { id: true } })),
      // Raw SQL: Prisma tidak bisa mengatur sequence. Tanpa ini, jenis pendaftaran baru dari menu PMB bisa bentrok ID.
      ...(tabel === "jenis_pendaftaran" && baru.length > 0
         ? [
              prisma.$queryRaw`SELECT setval(pg_get_serial_sequence('jenis_pendaftaran', 'id'), (SELECT max(id) FROM jenis_pendaftaran))::int AS nilai`,
           ]
         : []),
   ]);

   return baru.length + berubah.length;
};

/** `level` berurutan dari induk ke anak. */
export const simpanWilayahRepository = async (prisma: PrismaClient, level: Wilayah[][]) => {
   const tersimpan = await prisma.wilayah.findMany({
      select: { id: true, nama: true, id_level_wilayah: true, id_negara: true, id_induk_wilayah: true },
   });
   const lama = new Map(tersimpan.map((item) => [item.id, item]));
   const baru = level.map((isi) => isi.filter((item) => !lama.has(item.id)));
   const berubah = level.flat().filter((item) => {
      const ada = lama.get(item.id);

      return (
         ada &&
         (ada.nama !== item.nama ||
            Number(ada.id_level_wilayah ?? Number.NaN) !== item.id_level_wilayah ||
            (item.id_negara !== null && ada.id_negara !== item.id_negara) ||
            (item.id_induk_wilayah !== null && ada.id_induk_wilayah !== item.id_induk_wilayah))
      );
   });
   const jumlah = baru.flat().length + berubah.length;
   if (jumlah === 0) return 0;

   await prisma.$transaction([
      ...baru.flatMap(potong).map((isi) => prisma.wilayah.createMany({ data: isi, skipDuplicates: true })),
      ...berubah.map(({ id, nama, id_level_wilayah, id_negara, id_induk_wilayah }) =>
         prisma.wilayah.update({
            where: { id },
            data: { nama, id_level_wilayah, id_negara: id_negara ?? undefined, id_induk_wilayah: id_induk_wilayah ?? undefined },
            select: { id: true },
         }),
      ),
   ]);

   return jumlah;
};
