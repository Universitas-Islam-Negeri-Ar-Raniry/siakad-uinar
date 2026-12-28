import { expect, test } from "bun:test";
import { getOptionsRepository } from "../akademik/modules/data-pelengkap/mahasiswa/jalur-pendaftaran/repository";
import { getFormOptionsRepository } from "../pmb/modules/referensi/pendaftar/jalur-pendaftaran/repository";
import { lengkapiReferensiLama } from "./referensi-lama";

test("kode lama ditambahkan ke tabel yang memilikinya", () => {
   const hasil = lengkapiReferensiLama("jenis_pendaftaran", [{ id: 1, nama: "Peserta didik baru" }]);

   expect(hasil).toEqual([
      { id: 1, nama: "Peserta didik baru" },
      { id: 8, nama: "Pindahan Alih Bentuk" },
      { id: 11, nama: "Alih Jenjang" },
   ]);
});

test("tabel tanpa kode lama tidak berubah", () => {
   expect(lengkapiReferensiLama("agama", [{ id: 1, nama: "Islam" }])).toEqual([{ id: 1, nama: "Islam" }]);
});

test("nama dari Feeder dipakai bila kode itu kembali ada di daftarnya", () => {
   expect(lengkapiReferensiLama("pembiayaan", [{ id: 4, nama: "Nama baru" }])).toEqual([{ id: 4, nama: "Nama baru" }]);
});

test.each([
   ["PMB", getFormOptionsRepository],
   ["akademik", getOptionsRepository],
])("form jalur pendaftaran %s tidak menawarkan kode lama", async (_nama, ambil) => {
   const syarat: Record<string, unknown> = {};
   const model = (tabel: string) => ({
      findMany: async ({ where }: { where?: unknown } = {}) => {
         syarat[tabel] = where;
         return [];
      },
   });
   await ambil({ jalur_masuk: model("jalur_masuk"), jenis_pendaftaran: model("jenis_pendaftaran") } as never);

   expect(syarat).toEqual({ jalur_masuk: { id: { notIn: [1, 2, 5, 6, 7, 8] } }, jenis_pendaftaran: { id: { notIn: [8, 11] } } });
});
