import { expect, test } from "bun:test";
import { siapkanModul } from "../../bantuan.test";

test("fakultas hanya memuat id, kode, singkatan, dan nama", async () => {
   const get = await siapkanModul(["referensi"], {
      fakultas: { findMany: async () => [{ id: "f1", kode: "01", nama_singkat: "FSH", nama: "Syariah", telepon: "0651" }] },
   });
   const hasil = await get("/referensi/fakultas");

   expect(hasil.statusCode).toBe(200);
   expect(hasil.json()).toEqual({ success: true, data: [{ id: "f1", kode: "01", singkatan: "FSH", nama: "Syariah" }] });
});

test("program studi memuat jenjang dari tingkat_pend dan status aktif boolean", async () => {
   const dasar = { kode: "K", nama: "Prodi", id_fakultas: "f1", tingkat_pend: { jenjang: "S1" } };
   const get = await siapkanModul(["referensi"], {
      program_studi: {
         findMany: async () => [
            { ...dasar, id: "p1", status: "AKTIF" },
            { ...dasar, id: "p2", status: "TIDAK_AKTIF" },
            { ...dasar, id: "p3", status: null },
         ],
      },
   });
   const { data } = (await get("/referensi/program-studi")).json();

   expect(data[0]).toEqual({ id: "p1", kode: "K", nama: "Prodi", jenjang: "S1", id_fakultas: "f1", aktif: true });
   expect(data.map((item: { aktif: boolean }) => item.aktif)).toEqual([true, false, false]);
});

test("periode memakai tanggal YYYY-MM-DD atau null", async () => {
   const get = await siapkanModul(["referensi"], {
      periode: {
         findMany: async () => [
            {
               id_periode: 20261,
               nama: "Ganjil 2026",
               status: "AKTIF",
               tanggal_awal_kuliah: "2026-09-01T00:00:00.000Z",
               tanggal_akhir_kuliah: null,
            },
         ],
      },
   });

   expect((await get("/referensi/periode")).json().data).toEqual([
      { id_periode: 20261, nama: "Ganjil 2026", aktif: true, tanggal_awal_kuliah: "2026-09-01", tanggal_akhir_kuliah: null },
   ]);
});

test("status mahasiswa menggabungkan kedua daftar beserta jenisnya", async () => {
   const get = await siapkanModul(["referensi"], {
      status_mahasiswa: { findMany: async () => [{ id: "A", nama: "Aktif" }] },
      jenis_keluar: { findMany: async () => [{ id: "1", nama: "Lulus" }] },
   });

   expect((await get("/referensi/status-mahasiswa")).json().data).toEqual([
      { jenis: "JENIS_KELUAR", kode: "1", nama: "Lulus" },
      { jenis: "STATUS_MAHASISWA", kode: "A", nama: "Aktif" },
   ]);
});

test.each(["fakultas", "program-studi", "periode", "status-mahasiswa"])("%s memerlukan izin referensi", async (nama) => {
   const get = await siapkanModul(["mahasiswa", "rekap"], {});
   expect((await get(`/referensi/${nama}`)).statusCode).toBe(403);
});
