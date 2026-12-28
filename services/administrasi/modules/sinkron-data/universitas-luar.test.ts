import { expect, test } from "bun:test";
import { petakanUniversitasLuar, type FeederPt } from "./universitas-luar";
import { simpanUniversitasLuarRepository } from "./universitas-luar.repository";

const pt = (ubah: Partial<FeederPt> = {}): FeederPt => ({
   id_perguruan_tinggi: "pt-1",
   kode_perguruan_tinggi: "212138",
   nama_perguruan_tinggi: "Institut Agama Islam Hidayatullah Batam",
   nama_singkat: "IAI HIBA",
   ...ubah,
});
const lama = { id: "pt-1", kode: "212138", nama: "Institut Agama Islam Hidayatullah Batam", nama_singkat: "IAI HIBA" };

const simpan = async (data: FeederPt[], tersimpan: (typeof lama)[]) => {
   const ditulis: unknown[] = [];
   const prisma = {
      $transaction: (operasi: Promise<unknown>[]) => Promise.all(operasi),
      all_pt: {
         findMany: async () => tersimpan,
         createMany: async ({ data: baru }: { data: unknown[] }) => ditulis.push(...baru.map((item) => ({ tambah: item }))),
         update: async ({ where, data: ubah }: { where: { id: string }; data: object }) => ditulis.push({ ubah: where.id, ...ubah }),
      },
   };
   await simpanUniversitasLuarRepository(prisma as never, petakanUniversitasLuar(data));

   return ditulis;
};

test("spasi berlebih dirapikan dan nama singkat kosong menjadi null", () => {
   expect(petakanUniversitasLuar([pt({ nama_perguruan_tinggi: " FACHHOCHSCHULE  EMDEN ", nama_singkat: "" })])).toEqual([
      { id: "pt-1", kode: "212138", nama: "FACHHOCHSCHULE EMDEN", nama_singkat: null },
   ]);
});

test("baris tanpa nama dilewati", () => {
   expect(petakanUniversitasLuar([pt({ nama_perguruan_tinggi: null }), pt({ nama_perguruan_tinggi: " " })])).toEqual([]);
});

test("yang belum ada ditambahkan", async () => {
   expect(await simpan([pt()], [])).toEqual([{ tambah: lama }]);
});

test("kolom yang berbeda ditimpa nilai Feeder", async () => {
   expect(await simpan([pt()], [{ ...lama, nama: "IAI Hidayatullah" }])).toEqual([
      { ubah: "pt-1", kode: lama.kode, nama: lama.nama, nama_singkat: lama.nama_singkat },
   ]);
});

test("nilai kosong di Feeder tidak menghapus nilai yang tersimpan", async () => {
   const data = [pt({ nama_perguruan_tinggi: "Nama Baru", kode_perguruan_tinggi: null, nama_singkat: null })];

   expect(await simpan(data, [lama])).toEqual([{ ubah: "pt-1", kode: undefined, nama: "Nama Baru", nama_singkat: undefined }]);
});

test("data yang sama tidak ditulis ulang", async () => {
   expect(await simpan([pt({ nama_singkat: null })], [lama])).toEqual([]);
});
