import { expect, test } from "bun:test";
import { siapkanModul } from "../../bantuan.test";

const baris = {
   id_prodi: "p1",
   kode_prodi: "101",
   nama_prodi: "Hukum",
   id_fakultas: "f1",
   kode_fakultas: "01",
   singkatan_fakultas: "FSH",
   nama_fakultas: "Syariah",
   angkatan: 2022,
   status_jenis: "STATUS_MAHASISWA",
   status_kode: "A",
   status_nama: "Aktif",
   jumlah: 118,
};

test("satu baris per prodi, angkatan, dan status, tanpa identitas mahasiswa", async () => {
   const get = await siapkanModul(["rekap"], {
      $queryRaw: async () => [{ ...baris, nim: "220101001" }, { ...baris, status_jenis: null, status_kode: null, status_nama: null, jumlah: 2 }],
   });
   const hasil = await get("/rekap/mahasiswa");
   const dasar = {
      program_studi: { id: "p1", kode: "101", nama: "Hukum" },
      fakultas: { id: "f1", kode: "01", singkatan: "FSH", nama: "Syariah" },
      angkatan: 2022,
   };

   expect(hasil.statusCode).toBe(200);
   expect(hasil.json()).toEqual({
      success: true,
      data: [
         { ...dasar, status: { jenis: "STATUS_MAHASISWA", kode: "A", nama: "Aktif" }, jumlah: 118 },
         { ...dasar, status: null, jumlah: 2 },
      ],
   });
});

test("filter dikirim sebagai parameter, bukan teks SQL", async () => {
   const sql: { values: unknown[] }[] = [];
   const id = "3f0f6a52-0f0e-4a0b-9d38-0d7a3c1f6b11";
   const get = await siapkanModul(["rekap"], { $queryRaw: async (perintah: { values: unknown[] }) => (sql.push(perintah), []) });

   expect((await get(`/rekap/mahasiswa?id_fakultas=${id}&id_program_studi=${id}&angkatan=2022`)).statusCode).toBe(200);
   expect(sql[0].values).toEqual([id, id, 20220, 20229]);
});

test("izin mahasiswa saja tidak cukup", async () => {
   const get = await siapkanModul(["mahasiswa"], {});
   expect((await get("/rekap/mahasiswa")).statusCode).toBe(403);
});
