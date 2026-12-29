import { expect, test } from "bun:test";
import { siapkanModul } from "../../bantuan.test";

const baris = {
   nim: "220101001",
   id_periode_masuk: 20221,
   mahasiswa: {
      nama_mahasiswa: "Contoh Mahasiswa",
      nik: "1111222233334444",
      email_campus: "contoh@kampus",
      jenis_kelamin: "P",
      tempat_lahir: "Kota Contoh",
      tanggal_lahir: new Date("2005-01-31T00:00:00.000Z"),
      negara: { id: "ID", nama: "Indonesia" },
   },
   program_studi: {
      id: "p1",
      kode: "101",
      nama: "Hukum",
      tingkat_pend: { jenjang: "S1" },
      fakultas: { id: "f1", kode: "01", nama_singkat: "FSH", nama: "Syariah" },
   },
   status_mahasiswa: { id: "A", nama: "Aktif" },
   lulus_do: null,
   status_semester: [
      { id_semester: 20222, semester: 2, ipk: 3.5, periode: { nama: "2022/2023 Genap" }, status_mahasiswa: { id: "C", nama: "Cuti" } },
      { id_semester: 20221, semester: null, ipk: 3.4, periode: { nama: "2022/2023 Ganjil" }, status_mahasiswa: { id: "A", nama: "Aktif" } },
   ],
};

const keluaran = {
   nim: "220101001",
   nama: "Contoh Mahasiswa",
   program_studi: { id: "p1", kode: "101", nama: "Hukum", jenjang: "S1" },
   fakultas: { id: "f1", kode: "01", singkatan: "FSH", nama: "Syariah" },
   angkatan: 2022,
   status: { jenis: "STATUS_MAHASISWA", kode: "A", nama: "Aktif" },
};

const biodata = { jenis_kelamin: "P", tempat_lahir: "Kota Contoh", tanggal_lahir: "2005-01-31" };
const biodataKosong = { jenis_kelamin: null, tempat_lahir: null, tanggal_lahir: null, kewarganegaraan: null };

const detail = {
   ...keluaran,
   ...biodata,
   kewarganegaraan: { kode: "ID", nama: "Indonesia" },
   status_semester: [
      { periode: { id_periode: 20222, nama: "2022/2023 Genap" }, semester: 2, status: { kode: "C", nama: "Cuti" } },
      { periode: { id_periode: 20221, nama: "2022/2023 Ganjil" }, semester: null, status: { kode: "A", nama: "Aktif" } },
   ],
};

const dengan = (satu: unknown, daftar: unknown[] = [], catat: (args: unknown) => void = () => {}) =>
   siapkanModul(["mahasiswa"], {
      riwayat_pendidikan: {
         findUnique: async () => satu,
         findMany: async (args: unknown) => (catat(args), daftar),
         count: async () => 451,
      },
   });

test("detail memuat tepat field yang disepakati, tanpa NIK, email, dan IPK", async () => {
   const hasil = await (await dengan(baris))("/mahasiswa/220101001");

   expect(hasil.statusCode).toBe(200);
   expect(hasil.json()).toEqual({ success: true, data: detail });
});

test("mahasiswa tanpa biodata dan status tetap tampil", async () => {
   const hasil = await (await dengan({ ...baris, mahasiswa: null, status_mahasiswa: null }))("/mahasiswa/220101001");

   expect(hasil.statusCode).toBe(200);
   expect(hasil.json().data).toEqual({ ...detail, ...biodataKosong, nama: null, status: null });
});

test("biodata yang belum diisi bernilai null", async () => {
   const kosong = { jenis_kelamin: null, tempat_lahir: null, tanggal_lahir: null, negara: null };
   const hasil = await (await dengan({ ...baris, mahasiswa: { ...baris.mahasiswa, ...kosong } }))("/mahasiswa/220101001");

   expect(hasil.statusCode).toBe(200);
   expect(hasil.json().data).toEqual({ ...detail, ...biodataKosong });
});

// Extension di prisma.ts mengubah setiap Date hasil query menjadi teks ISO.
test("tanggal lahir berupa teks ISO dari prisma tetap terbaca", async () => {
   const mahasiswa = { ...baris.mahasiswa, tanggal_lahir: "2005-01-31T00:00:00.000Z" };
   const hasil = await (await dengan({ ...baris, mahasiswa }))("/mahasiswa/220101001");

   expect(hasil.statusCode).toBe(200);
   expect(hasil.json().data.tanggal_lahir).toBe("2005-01-31");
});

test("mahasiswa yang belum punya AKM mendapat daftar semester kosong", async () => {
   const hasil = await (await dengan({ ...baris, status_semester: [] }))("/mahasiswa/220101001");

   expect(hasil.json().data.status_semester).toEqual([]);
});

test("NIM tidak ditemukan menghasilkan 404", async () => {
   const hasil = await (await dengan(null))("/mahasiswa/1");

   expect(hasil.statusCode).toBe(404);
   expect(hasil.json()).toEqual({ success: false, message: "Mahasiswa tidak ditemukan", errors: [] });
});

test("cari dengan NIM di badan menjawab sama dengan detail", async () => {
   const args: unknown[] = [];
   const model = { riwayat_pendidikan: { findUnique: async (a: unknown) => (args.push(a), baris) } };
   const hasil = await (await siapkanModul(["mahasiswa"], model))("/mahasiswa/cari", { nim: "220101001" });

   expect(hasil.statusCode).toBe(200);
   expect(hasil.json()).toEqual({ success: true, data: detail });
   expect(args).toEqual([expect.objectContaining({ where: { nim: "220101001" } })]);
});

test("cari NIM yang tidak dikenal menghasilkan 404 yang sama", async () => {
   const hasil = await (await dengan(null))("/mahasiswa/cari", { nim: "1" });

   expect(hasil.statusCode).toBe(404);
   expect(hasil.json()).toEqual({ success: false, message: "Mahasiswa tidak ditemukan", errors: [] });
});

test.each([{}, { nim: "" }, { nim: "1".repeat(51) }, { nim: "1", nama: "x" }])("cari dengan badan %j ditolak 400", async (badan) => {
   expect((await (await dengan(baris))("/mahasiswa/cari", badan)).statusCode).toBe(400);
});

test("cari membutuhkan izin mahasiswa", async () => {
   expect((await (await siapkanModul(["referensi"], {}))("/mahasiswa/cari", { nim: "1" })).statusCode).toBe(403);
});

test("daftar memakai halaman bawaan dan urutan NIM", async () => {
   const panggilan: unknown[] = [];
   const hasil = await (await dengan(null, [baris], (args) => panggilan.push(args)))("/mahasiswa");

   expect(hasil.json()).toEqual({ success: true, data: [keluaran], meta: { page: 1, limit: 50, total: 451 } });
   expect(panggilan[0]).toMatchObject({ take: 50, skip: 0, orderBy: { nim: "asc" } });
});

test("halaman ketiga melewati dua halaman pertama", async () => {
   const panggilan: unknown[] = [];
   await (await dengan(null, [], (args) => panggilan.push(args)))("/mahasiswa?page=3&limit=200");

   expect(panggilan[0]).toMatchObject({ take: 200, skip: 400 });
});

test.each(["status=A", "status_jenis=JENIS_KELUAR", "status_jenis=LAIN&status=A", "id_program_studi=abc", "id_fakultas=1", "angkatan=22"])(
   "filter %s ditolak",
   async (query) => {
      expect((await (await dengan(null))(`/mahasiswa?${query}`)).statusCode).toBe(400);
   },
);
