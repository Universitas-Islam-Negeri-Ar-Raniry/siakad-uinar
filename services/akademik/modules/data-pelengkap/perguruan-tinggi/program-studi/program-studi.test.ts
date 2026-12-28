import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import Fastify from "fastify";
import { redis } from "../../../../helpers/redis/redis";
import ajvCompilerPlugin from "../../../../middleware/ajv-compiler";
import { normalizeEmptyString } from "../../../../middleware/normalizeEmptyString";
import { dataPelengkapPerguruanTinggiProgramStudiController } from "./controller";

const ID = "40ab84a2-efa1-4dcb-b8a6-f2a5277bb97e";

let mata: { mockRestore: () => void }[];

beforeEach(() => {
   mata = [
      spyOn(redis, "get").mockImplementation((async () => null) as never),
      spyOn(redis, "set").mockImplementation((async () => "OK") as never),
      spyOn(redis, "scanStream").mockImplementation((() => []) as never),
   ];
});

afterEach(() => {
   mata.forEach((item) => item.mockRestore());
});

const siapkan = async () => {
   const pejabat: unknown[] = [];
   const upsert = async () => ({});
   const tx = {
      program_studi: { count: async () => 0, create: async () => ({ id: ID }), update: async () => ({}) },
      pejabat_program_studi: { upsert: async ({ create }: { create: unknown }) => pejabat.push(create) },
      informasi_akademik_program_studi: { upsert },
      akreditasi_program_studi: { upsert },
      kontak_program_studi: { upsert },
      informasi_program_studi: { upsert },
   };
   const app = Fastify();
   await app.register(ajvCompilerPlugin);
   app.decorate("prisma", { $transaction: async (kerja: (klien: typeof tx) => unknown) => kerja(tx) } as never);
   // Sama dengan hook di app.ts: string kosong menjadi null sebelum validasi.
   app.addHook("preValidation", async (request) => {
      normalizeEmptyString(request.body);
   });
   await app.register(dataPelengkapPerguruanTinggiProgramStudiController, { prefix: "/program-studi" });

   return { app, pejabat };
};

const payload = (ketua: object, sekretaris: object) => ({
   id_fakultas: ID,
   kode: "11201",
   nama: "Kedokteran",
   nama_singkat: "PSD",
   id_jenjang_pend: ID,
   pejabat_program_studi: { ketua, sekretaris },
   informasi_akademik_program_studi: {
      sks_lulus_minimal: 144,
      ipk_lulus_minimal: 2,
      tugas_akhir_wajib_untuk_kelulusan: "AKTIF",
      id_jenis_aktivitas_mahasiswa: 22,
      maks_dosen_pembimbing: 2,
      maks_dosen_penguji: 2,
   },
   akreditasi_program_studi: {},
   kontak_program_studi: {},
   informasi_program_studi: {},
});

const kosong = { value: "", label: "" };

for (const [aksi, method, url] of [
   ["menambah", "POST", "/program-studi"],
   ["mengubah", "PUT", `/program-studi/${ID}`],
] as const) {
   test(`${aksi} program studi tanpa ketua dan sekretaris`, async () => {
      const { app, pejabat } = await siapkan();
      const hasil = await app.inject({ method, url, payload: payload(kosong, kosong) });

      expect(hasil.statusCode).toBe(200);
      expect(pejabat).toEqual([{ id_program_studi: ID, ketua: "", nama_ketua: "", sekretaris: "", nama_sekretaris: "" }]);
   });

   test(`${aksi} program studi menyimpan nama pejabat dari label`, async () => {
      const { app, pejabat } = await siapkan();
      const isi = payload({ value: "1", label: "1 - Ani" }, { value: "2", label: "2 - Budi" });
      const hasil = await app.inject({ method, url, payload: isi });

      expect(hasil.statusCode).toBe(200);
      expect(pejabat).toEqual([{ id_program_studi: ID, ketua: "1", nama_ketua: "Ani", sekretaris: "2", nama_sekretaris: "Budi" }]);
   });
}
