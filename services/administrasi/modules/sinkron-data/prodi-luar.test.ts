import { expect, test } from "bun:test";
import { petakanProdiLuar, type FeederProdi } from "./prodi-luar";
import { simpanProdiLuarRepository } from "./prodi-luar.repository";

const prodi = (ubah: Partial<FeederProdi> = {}): FeederProdi => ({
   id_perguruan_tinggi: "pt-1",
   kode_perguruan_tinggi: "212060",
   nama_perguruan_tinggi: "Institut Islam Mambaul Ulum Surakarta",
   id_prodi: "prodi-1",
   kode_program_studi: "86232",
   nama_program_studi: "Pendidikan  Guru Madrasah Ibtidaiyah",
   status: "A",
   id_jenjang_pendidikan: "30",
   nama_jenjang_pendidikan: "S1",
   ...ubah,
});
const lama = {
   id_perguruan_tinggi: "pt-1",
   kode_perguruan_tinggi: "212060",
   nama_perguruan_tinggi: "Institut Islam Mambaul Ulum Surakarta",
   id_prodi: "prodi-1",
   kode_program_studi: "86232",
   nama_program_studi: "Pendidikan Guru Madrasah Ibtidaiyah",
   status: "A",
   id_jenjang_pendidikan: 30,
   nama_jenjang_pendidikan: "S1",
};

const simpan = async (data: FeederProdi[], tersimpan: object[]) => {
   const ditulis: unknown[] = [];
   const prisma = {
      $transaction: (operasi: Promise<unknown>[]) => Promise.all(operasi),
      all_prodi: {
         findMany: async () => tersimpan,
         createMany: async ({ data: baru }: { data: unknown[] }) => ditulis.push(...baru.map((item) => ({ tambah: item }))),
         update: async ({ where, data: ubah }: { where: { id_prodi: string }; data: object }) =>
            ditulis.push(JSON.parse(JSON.stringify({ ubah: where.id_prodi, ...ubah }))),
      },
   };
   await simpanProdiLuarRepository(prisma as never, petakanProdiLuar(data));

   return ditulis;
};

test("nama dirapikan dan jenjang menjadi angka", () => {
   expect(petakanProdiLuar([prodi()])).toEqual([lama]);
});

test("prodi tanpa nama atau tanpa perguruan tinggi dilewati", () => {
   expect(petakanProdiLuar([prodi({ nama_program_studi: null }), prodi({ id_perguruan_tinggi: null })])).toEqual([]);
});

test("yang belum ada ditambahkan dan yang sama tidak ditulis", async () => {
   expect(await simpan([prodi()], [])).toEqual([{ tambah: lama }]);
   expect(await simpan([prodi()], [lama])).toEqual([]);
});

test("nilai berbeda ditimpa tanpa menghapus nilai yang kosong di Feeder", async () => {
   const { id_prodi: _id, kode_program_studi: _kode, ...sisa } = lama;

   expect(await simpan([prodi({ status: "H", kode_program_studi: null })], [lama])).toEqual([{ ubah: "prodi-1", ...sisa, status: "H" }]);
});
