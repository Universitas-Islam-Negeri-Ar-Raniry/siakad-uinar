import { expect, test } from "bun:test";
import { siapkanModul } from "../../bantuan.test";

// Data contoh, bukan mahasiswa sungguhan.
const NIM = "900000000800";
const ALAMAT = "/api/v1/mahasiswa/cari";

const akm = (id_semester: number, semester: number | null, id_status_mahasiswa = "A") => ({
   id_semester,
   semester,
   id_status_mahasiswa,
   periode: { nama: `nama ${id_semester}` },
});

const baris = {
   nim: NIM,
   id_status_mahasiswa: "A",
   mahasiswa: {
      nama_mahasiswa: "Mahasiswa Contoh A",
      nik: "1111222233334444",
      handphone: "0800",
      tempat_lahir: "Kota Contoh",
      tanggal_lahir: new Date("2005-01-31T00:00:00.000Z"),
      jalan: "Jalan Contoh 1",
      dusun: null,
      rt: "1",
      rw: "2",
      kelurahan: "Desa Contoh",
      negara: { nama: "Indonesia" },
   },
   program_studi: { kode: "00000", nama: "Prodi Contoh", fakultas: { id: "f1", nama_singkat: "FSH", nama: "Fakultas Contoh" } },
   lulus_do: null as { id_jenis_keluar: string } | null,
   status_semester: [akm(20261, 5), akm(20252, 4)],
   tugas_akhir: [] as { judul: string }[],
};

const siapkan = (satu: unknown, opsi: { aktif?: number | null; tanpaSebelumnya?: boolean; izin?: string[] } = {}) => {
   const aktif = opsi.aktif === undefined ? 20261 : opsi.aktif;

   return siapkanModul(opsi.izin ?? ["mahasiswa_rinci"], {
      periode: {
         findFirst: async () => (aktif ? { id_periode: aktif, nama: `nama ${aktif}` } : null),
         findUnique: async ({ where }: { where: { id_periode: number } }) =>
            opsi.tanpaSebelumnya ? null : { id_periode: where.id_periode, nama: `nama ${where.id_periode}` },
      },
      riwayat_pendidikan: {
         findUnique: async () => {
            if (satu instanceof Error) throw satu;
            return satu;
         },
      },
   });
};

const cari = async (satu: unknown, opsi?: Parameters<typeof siapkan>[1]) => (await siapkan(satu, opsi))(ALAMAT, { nim: NIM });

test("mahasiswa aktif dijawab tepat sesuai kontrak, tanpa NIK dan nomor HP", async () => {
   const hasil = await cari(baris);

   expect(hasil.statusCode).toBe(200);
   expect(hasil.json()).toEqual({
      periode_berjalan: { kode: "20261", nama: "nama 20261" },
      periode_sebelumnya: { kode: "20252", nama: "nama 20252" },
      mahasiswa: {
         nim: NIM,
         nama: "Mahasiswa Contoh A",
         prodi: { kode_pddikti: "00000", nama: "Prodi Contoh" },
         fakultas: { id: "f1", singkatan: "FSH", nama: "Fakultas Contoh" },
         status: "aktif",
         akm_terakhir: { periode: { kode: "20261", nama: "nama 20261" }, semester: 5 },
         akm_dua_periode: [
            { periode: { kode: "20261", nama: "nama 20261" }, semester: 5, status: "aktif" },
            { periode: { kode: "20252", nama: "nama 20252" }, semester: 4, status: "aktif" },
         ],
         tempat_lahir: "Kota Contoh",
         tanggal_lahir: "2005-01-31",
         kebangsaan: "Indonesia",
         alamat: "Jalan Contoh 1, RT 1 RW 2, Desa Contoh",
         judul_tugas_akhir: null,
      },
   });
});

test("NIM tidak dikenal dijawab 200 dengan mahasiswa null dan kedua periode", async () => {
   const hasil = await cari(null);

   expect(hasil.statusCode).toBe(200);
   expect(hasil.json()).toEqual({
      periode_berjalan: { kode: "20261", nama: "nama 20261" },
      periode_sebelumnya: { kode: "20252", nama: "nama 20252" },
      mahasiswa: null,
   });
});

test("data yang kosong dikirim null, bukan dihilangkan", async () => {
   const kosong = { tempat_lahir: null, tanggal_lahir: null, jalan: null, rt: null, rw: null, kelurahan: " ", negara: null };
   const { mahasiswa } = (await cari({ ...baris, mahasiswa: { ...baris.mahasiswa, ...kosong }, status_semester: [] })).json();

   expect(mahasiswa).toMatchObject({
      akm_terakhir: null,
      akm_dua_periode: [],
      tempat_lahir: null,
      tanggal_lahir: null,
      kebangsaan: null,
      alamat: null,
      judul_tugas_akhir: null,
   });
});

test("judul tugas akhir ikut dikirim", async () => {
   expect((await cari({ ...baris, tugas_akhir: [{ judul: "Judul Contoh" }] })).json().mahasiswa.judul_tugas_akhir).toBe("Judul Contoh");
});

test.each([
   [20261, "20252"],
   [20252, "20251"],
   [20253, "20252"],
])("periode sebelum %i adalah %s", async (aktif, sebelumnya) => {
   expect((await cari(null, { aktif })).json().periode_sebelumnya.kode).toBe(sebelumnya);
});

test("semester pendek dan periode yang akan datang tidak dihitung sebagai AKM", async () => {
   const status_semester = [akm(20262, 6), akm(20261, 5), akm(20253, 4), akm(20252, 4, "C"), akm(20251, 3)];
   const { mahasiswa } = (await cari({ ...baris, status_semester })).json();

   expect(mahasiswa.akm_terakhir.periode.kode).toBe("20261");
   expect(mahasiswa.akm_dua_periode.map((a: { periode: { kode: string }; status: string }) => [a.periode.kode, a.status])).toEqual([
      ["20261", "aktif"],
      ["20252", "cuti"],
   ]);
});

test("AKM lama tetap menjadi AKM terakhir, tetapi tidak masuk dua periode", async () => {
   const { mahasiswa } = (await cari({ ...baris, status_semester: [akm(20251, 3, "N")] })).json();

   expect(mahasiswa).toMatchObject({ status: "nonaktif", akm_terakhir: { semester: 3 }, akm_dua_periode: [] });
});

test.each([
   ["1", "lulus"],
   ["2", "nonaktif"],
   ["3", "nonaktif"],
])("jenis keluar %s mengalahkan AKM terakhir dan menjadi %s, AKM tetap dikirim", async (id_jenis_keluar, status) => {
   const { mahasiswa } = (await cari({ ...baris, lulus_do: { id_jenis_keluar } })).json();

   expect(mahasiswa.status).toBe(status);
   expect(mahasiswa.akm_dua_periode).toHaveLength(2);
});

test.each([
   ["A", "aktif"],
   ["M", "aktif"],
   ["G", "aktif"],
   ["C", "cuti"],
   ["N", "nonaktif"],
])("status AKM %s dibaca %s", async (kode, status) => {
   const { mahasiswa } = (await cari({ ...baris, status_semester: [akm(20261, 5, kode)] })).json();

   expect(mahasiswa.status).toBe(status);
   expect(mahasiswa.akm_dua_periode[0].status).toBe(status);
});

test("tanpa AKM, status diambil dari riwayat pendidikan; kosong berarti nonaktif", async () => {
   const status = async (id_status_mahasiswa: string | null) =>
      (await cari({ ...baris, status_semester: [], id_status_mahasiswa })).json().mahasiswa.status;

   expect(await status("A")).toBe("aktif");
   expect(await status(null)).toBe("nonaktif");
});

test.each([
   ["basis data terganggu", new Error(`gagal membaca ${NIM}`), {}],
   ["tidak ada periode aktif", baris, { aktif: null }],
   ["periode sebelumnya belum terdaftar", baris, { tanpaSebelumnya: true }],
   ["nama kosong", { ...baris, mahasiswa: null }, {}],
   ["kode prodi bukan lima angka", { ...baris, program_studi: { ...baris.program_studi, kode: "101" } }, {}],
   ["semester AKM kosong", { ...baris, status_semester: [akm(20261, null)] }, {}],
   ["kode status tidak dikenal", { ...baris, status_semester: [akm(20261, 5, "U")] }, {}],
])("%s dijawab 503, bukan mahasiswa null", async (_sebab, satu, opsi) => {
   const hasil = await cari(satu, opsi);

   expect(hasil.statusCode).toBe(503);
   expect(hasil.json()).toEqual({ success: false, message: "Data mahasiswa tidak bisa dibaca", errors: [] });
});

test.each([{}, { nim: "" }, { nim: NIM, nama: "x" }])("badan %j ditolak 400", async (badan) => {
   expect((await (await siapkan(baris))(ALAMAT, badan)).statusCode).toBe(400);
});

test("izin mahasiswa saja tidak cukup, karena jawabannya memuat tanggal lahir dan alamat", async () => {
   expect((await cari(baris, { izin: ["mahasiswa"] })).statusCode).toBe(403);
});
