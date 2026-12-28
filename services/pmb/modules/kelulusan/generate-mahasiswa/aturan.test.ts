import { describe, expect, test } from "bun:test";
import {
   bangunWhereGenerate,
   ID_PERGURUAN_TINGGI,
   petaBiodataMahasiswa,
   petaRiwayatPendidikan,
   pilahTargetGenerate,
   POLA_CACHE_GENERATE,
   prosesGenerateMassal,
   statusGenerate,
   URUTAN_GENERATE,
   type HasilGenerate,
   type SumberBiodata,
   type SumberRiwayat,
} from "./aturan";

const P5 = "00000000-0000-0000-0000-000000000005";

describe("statusGenerate", () => {
   test("tanpa daftar ulang → BELUM_DAFTAR_ULANG", () =>
      expect(statusGenerate({ daftar_ulang: null, sudah_mahasiswa: false })).toBe("BELUM_DAFTAR_ULANG"));
   test("belum lunas → MENUNGGU_PEMBAYARAN", () =>
      expect(statusGenerate({ daftar_ulang: { lunas_pada: null, nim: null }, sudah_mahasiswa: false })).toBe("MENUNGGU_PEMBAYARAN"));
   test("lunas tanpa NIM → MENUNGGU_PEMBAYARAN", () =>
      expect(statusGenerate({ daftar_ulang: { lunas_pada: "2026-12-01", nim: null }, sudah_mahasiswa: false })).toBe(
         "MENUNGGU_PEMBAYARAN",
      ));
   test("lunas ber-NIM → SIAP", () =>
      expect(statusGenerate({ daftar_ulang: { lunas_pada: "2026-12-01", nim: "260101001" }, sudah_mahasiswa: false })).toBe("SIAP"));
   test("sudah mahasiswa → SUDAH apa pun daftar ulangnya", () => {
      expect(statusGenerate({ daftar_ulang: { lunas_pada: "2026-12-01", nim: "260101001" }, sudah_mahasiswa: true })).toBe("SUDAH");
      expect(statusGenerate({ daftar_ulang: null, sudah_mahasiswa: true })).toBe("SUDAH");
   });
});

describe("bangunWhereGenerate", () => {
   const dasar = {
      id_periode_pendaftaran: "p",
      aktif: "IYA",
      pembatalan_nim_pendaftar: null,
      pilihan_prodi_pendaftar: { some: { id_program_studi: P5, status_lulus: "DITERIMA" } },
   };

   test("cakupan dasar", () => expect(bangunWhereGenerate({ id_periode_pendaftaran: "p", id_program_studi: P5 }, [])).toEqual(dasar));

   test("tanpa cakupan → semua pendaftar aktif yang diterima di prodi mana pun", () =>
      expect(bangunWhereGenerate({}, [])).toEqual({
         aktif: "IYA",
         pembatalan_nim_pendaftar: null,
         pilihan_prodi_pendaftar: { some: { status_lulus: "DITERIMA" } },
      }));

   test("periode saja / prodi saja", () => {
      expect(bangunWhereGenerate({ id_periode_pendaftaran: "p" }, [])).toEqual({
         id_periode_pendaftaran: "p",
         aktif: "IYA",
         pembatalan_nim_pendaftar: null,
         pilihan_prodi_pendaftar: { some: { status_lulus: "DITERIMA" } },
      });
      expect(bangunWhereGenerate({ id_program_studi: P5 }, [])).toEqual({
         aktif: "IYA",
         pembatalan_nim_pendaftar: null,
         pilihan_prodi_pendaftar: { some: { id_program_studi: P5, status_lulus: "DITERIMA" } },
      });
   });

   test("search di-trim dan mencari nama, kode, NIK, NIM", () =>
      expect(bangunWhereGenerate({ id_periode_pendaftaran: "p", id_program_studi: P5, search: " budi " }, []).OR).toEqual([
         { nama_mahasiswa: { contains: "budi", mode: "insensitive" } },
         { kode_pendaftar: { contains: "budi", mode: "insensitive" } },
         { nik: { contains: "budi", mode: "insensitive" } },
         { daftar_ulang_pendaftar: { nim: { contains: "budi" } } },
      ]));

   test("search kosong tidak menambah OR", () =>
      expect(bangunWhereGenerate({ id_periode_pendaftaran: "p", id_program_studi: P5, search: "  ", status: "" }, [])).toEqual(dasar));

   test("NIM batal tidak pernah ikut generate", () =>
      expect(bangunWhereGenerate({ status: "SIAP" }, []).pembatalan_nim_pendaftar).toBeNull());

   test("filter status", () => {
      const w = (status: "BELUM_DAFTAR_ULANG" | "MENUNGGU_PEMBAYARAN" | "SIAP" | "SUDAH") =>
         bangunWhereGenerate({ id_periode_pendaftaran: "p", id_program_studi: P5, status }, ["n1"]).daftar_ulang_pendaftar;
      expect(w("BELUM_DAFTAR_ULANG")).toBeNull();
      expect(w("MENUNGGU_PEMBAYARAN")).toEqual({ OR: [{ lunas_pada: null }, { nim: null }] });
      expect(w("SIAP")).toEqual({ lunas_pada: { not: null }, nim: { not: null, notIn: ["n1"] } });
      expect(w("SUDAH")).toEqual({ nim: { in: ["n1"] } });
   });

   test("urutan nama lalu id", () => expect(URUTAN_GENERATE).toEqual([{ nama_mahasiswa: "asc" }, { id: "asc" }]));
});

describe("pilahTargetGenerate", () => {
   const baris = [
      { id: "a", kode: "A", status: "SIAP" as const },
      { id: "b", kode: "B", status: "SUDAH" as const },
      { id: "c", kode: "C", status: "MENUNGGU_PEMBAYARAN" as const },
      { id: "d", kode: "D", status: "BELUM_DAFTAR_ULANG" as const },
      { id: "e", kode: "E", status: "SIAP" as const },
   ];

   test("tanpa daftar diminta → semua SIAP, lainnya diabaikan", () =>
      expect(pilahTargetGenerate(undefined, baris)).toEqual({
         proses: [
            { id: "a", kode: "A" },
            { id: "e", kode: "E" },
         ],
         sudah: 0,
         gagal: [],
      }));

   test("daftar diminta dipilah per status", () =>
      expect(pilahTargetGenerate(["a", "b", "c", "d", "x", "a"], baris)).toEqual({
         proses: [{ id: "a", kode: "A" }],
         sudah: 1,
         gagal: [
            { kode: "C", pesan: "Daftar ulang belum lunas atau NIM belum terbit." },
            { kode: "D", pesan: "Belum melakukan daftar ulang." },
            { kode: "x", pesan: "Pendaftar tidak termasuk penerimaan program studi pada periode ini." },
         ],
      }));

   test("daftar kosong → tidak ada apa pun", () => expect(pilahTargetGenerate([], baris)).toEqual({ proses: [], sudah: 0, gagal: [] }));
});

const sumberBiodata: SumberBiodata = {
   nama_mahasiswa: "Budi",
   jenis_kelamin: "L",
   tempat_lahir: "Banda Aceh",
   tanggal_lahir: new Date("2008-01-02"),
   id_agama: 1,
   nik: "1171000000000001",
   nisn: "0081234567",
   npwp: null,
   id_negara: "ID",
   jalan: "Jl. A",
   dusun: "Dusun B",
   rt: "01",
   rw: "02",
   kelurahan: "Kel",
   kode_pos: 23111,
   id_wilayah: "060101",
   id_jenis_tinggal: 1,
   id_alat_transportasi: 2,
   telepon: null,
   handphone: "0812",
   email: "budi@example.com",
   penerima_kps: "TIDAK",
   nomor_kps: null,
   id_suku: null,
   berat_badan: null,
   tinggi_badan: null,
   golongan_darah: "O",
   nomor_kk: "1171",
   id_jas_almamater: 3,
   kebutuhan_khusus_pendaftar: [{ id_kebutuhan_khusus: 3 }, { id_kebutuhan_khusus: 1 }],
};

describe("petaBiodataMahasiswa", () => {
   const now = new Date("2026-12-15T00:00:00Z");

   test("menyalin biodata dan memilih kebutuhan khusus terkecil", () => {
      const hasil = petaBiodataMahasiswa(sumberBiodata, "admin", now);
      expect(hasil).toMatchObject({
         nama_mahasiswa: "Budi",
         nik: "1171000000000001",
         nisn: "0081234567",
         id_wilayah: "060101",
         email: "budi@example.com",
         golongan_darah: "O",
         nomor_kk: "1171",
         id_jas_almamater: 3,
         id_kebutuhan_khusus: 1,
         create_at: now,
         user_modified: "admin",
      });
      expect("id" in hasil).toBe(false);
      expect("kebutuhan_khusus_pendaftar" in hasil).toBe(false);
   });

   test("tanpa kebutuhan khusus → null", () =>
      expect(petaBiodataMahasiswa({ ...sumberBiodata, kebutuhan_khusus_pendaftar: [] }, "admin", now).id_kebutuhan_khusus).toBeNull());
});

describe("petaRiwayatPendidikan", () => {
   const now = new Date("2026-12-15T00:00:00Z");
   const sumber: SumberRiwayat = {
      id_mahasiswa: "00000000-0000-0000-0000-000000000010",
      nim: "260101001",
      id_prodi: P5,
      id_tahun_kurikulum: "00000000-0000-0000-0000-000000000007",
      id_kurikulum_prodi: "00000000-0000-0000-0000-000000000070",
      tanggal_daftar: new Date("2026-06-01"),
      periode: {
         id_periode: 20261,
         id_sistem_kuliah: "00000000-0000-0000-0000-000000000001",
         id_jalur_pendaftaran: 4,
         jalur: { id_jalur_masuk: 9, id_jenis_pendaftaran: 1 },
      },
      biaya_daftar_ulang: null,
      asal: null,
   };

   test("nilai tetap dan turunan", () =>
      expect(petaRiwayatPendidikan(sumber, "admin", now)).toEqual({
         id_mahasiswa: "00000000-0000-0000-0000-000000000010",
         nim: "260101001",
         id_prodi: P5,
         id_periode_masuk: 20261,
         angkatan: 2026,
         tanggal_daftar: sumber.tanggal_daftar,
         id_perguruan_tinggi: ID_PERGURUAN_TINGGI,
         id_status_mahasiswa: "A",
         id_pembiayaan: 1,
         biaya_masuk: 0,
         id_jalur_pendaftaran: 4,
         id_jalur_masuk: 9,
         id_jenis_pendaftaran: 1,
         id_sistem_kuliah: "00000000-0000-0000-0000-000000000001",
         id_tahun_kurikulum: "00000000-0000-0000-0000-000000000007",
         id_kurikulum_prodi: "00000000-0000-0000-0000-000000000070",
         id_perguruan_tinggi_asal: null,
         id_prodi_asal: null,
         id_bidang_minat: null,
         sks_diakui: null,
         id_registrasi_mahasiswa: null,
         create_at: now,
         user_modified: "admin",
      }));

   test("biaya dan asal terisi", () => {
      const hasil = petaRiwayatPendidikan(
         { ...sumber, biaya_daftar_ulang: 2500000, asal: { id_all_pt: "pt", id_all_prodi: "pr" } },
         "admin",
         now,
      );
      expect(hasil.biaya_masuk).toBe(2500000);
      expect(hasil.id_perguruan_tinggi_asal).toBe("pt");
      expect(hasil.id_prodi_asal).toBe("pr");
   });

   test("konstanta perguruan tinggi", () => expect(ID_PERGURUAN_TINGGI).toBe("395e7c45-e1ce-488c-a18c-002b72a84071"));
});

describe("prosesGenerateMassal", () => {
   test("mengumpulkan hasil dan tetap lanjut saat galat", async () => {
      const hasil: Record<string, HasilGenerate | Error> = {
         a: { status: "DIBUAT", nim: "1", biodata: "BARU" },
         b: { status: "SUDAH" },
         c: { status: "GAGAL", pesan: "Pendaftar nonaktif." },
         d: Object.assign(new Error("unik"), { code: "P2002" }),
         e: new Error("timeout"),
         f: { status: "DIBUAT", nim: "2", biodata: "LAMA" },
      };
      const daftar = Object.keys(hasil).map((id) => ({ id, kode: id.toUpperCase() }));
      const r = await prosesGenerateMassal(daftar, async (id) => {
         const h = hasil[id];
         if (h instanceof Error) throw h;
         return h as HasilGenerate;
      });
      expect(r).toEqual({
         dibuat: [
            { kode: "A", nim: "1", biodata: "BARU" },
            { kode: "F", nim: "2", biodata: "LAMA" },
         ],
         sudah: 2,
         gagal: [
            { kode: "C", pesan: "Pendaftar nonaktif." },
            { kode: "E", pesan: "Gagal diproses. Coba generate lagi." },
         ],
      });
   });
});

test("pola cache mencakup halaman ini dan daftar mahasiswa akademik", () =>
   expect(POLA_CACHE_GENERATE).toEqual(["GET:/kelulusan/generate-mahasiswa*", "GET:/portal/mahasiswa*"]));

describe("schema generate mahasiswa", async () => {
   const { default: Ajv } = await import("ajv");
   const { default: addFormats } = await import("ajv-formats");
   const { bodyGenerate, queryGenerate, queryRingkasan } = await import("./schema");

   // Opsi sama dengan middleware/ajv-compiler.ts.
   const ajv = new Ajv({ allErrors: true, removeAdditional: true, useDefaults: true, coerceTypes: true });
   addFormats(ajv);
   const query = ajv.compile(queryGenerate);
   const ringkasan = ajv.compile(queryRingkasan);
   const body = ajv.compile(bodyGenerate);
   const uuid = "3f2504e0-4f89-41d3-9a0c-0305e82c3301";
   const cakupan = { id_periode_pendaftaran: uuid, id_program_studi: P5 };

   test("query: periode dan prodi opsional, string kosong diterima", () => {
      expect(query({ page: "0", limit: "25" })).toBe(true);
      expect(query({ page: "0", limit: "25", id_periode_pendaftaran: "", id_program_studi: "", status: "", search: "" })).toBe(true);
      expect(query({ page: "0", limit: "25", id_periode_pendaftaran: uuid })).toBe(true);
      expect(query({ page: "0", limit: "25", ...cakupan, status: "" })).toBe(true);
      expect(query({ page: "0", limit: "25", ...cakupan, status: "LULUS" })).toBe(false);
      expect(query({ page: "0", limit: "25", id_program_studi: "abc" })).toBe(false);
      expect(query({ page: "0", limit: "25", id_periode_pendaftaran: "bukan-uuid" })).toBe(false);
      expect(ringkasan({})).toBe(true);
      expect(ringkasan({ id_periode_pendaftaran: "", id_program_studi: "" })).toBe(true);
      expect(ringkasan({ ...cakupan })).toBe(true);
   });

   test("body generate", () => {
      const dasar = { id_periode_pendaftaran: uuid, id_program_studi: P5, id_tahun_kurikulum: "00000000-0000-0000-0000-000000000007" };
      expect(body({ ...dasar })).toBe(true);
      expect(body({ id_periode_pendaftaran: uuid, id_program_studi: P5 })).toBe(false);
      expect(body({ ...dasar, id_pendaftar: [] })).toBe(false);
      expect(body({ ...dasar, id_pendaftar: Array.from({ length: 501 }, () => uuid) })).toBe(false);
      expect(body({ ...dasar, id_pendaftar: ["bukan-uuid"] })).toBe(false);
      expect(body({ ...dasar, id_pendaftar: [uuid] })).toBe(true);
   });
});

describe("cache halaman ikut dihapus saat sumber data berubah", () => {
   test("tandai lunas / daftar ulang menghapus cache generate", async () => {
      const { POLA_CACHE_DAFTAR_ULANG } = await import("../../daftar-ulang/aturan");
      expect(POLA_CACHE_DAFTAR_ULANG).toContain("GET:/kelulusan/generate-mahasiswa*");
   });
   test("perubahan kelulusan menghapus cache generate", async () => {
      const { POLA_CACHE_KELULUSAN } = await import("../aturan");
      expect(POLA_CACHE_KELULUSAN).toContain("GET:/kelulusan/generate-mahasiswa*");
   });
   test("opsi form (kurikulum dari akademik) di-cache singkat", async () => {
      const { TTL_FORM_OPTIONS } = await import("./aturan");
      expect(TTL_FORM_OPTIONS).toBe(60);
   });
});

describe("pilihBiodata", async () => {
   const { pilihBiodata } = await import("./aturan");
   test("NIK sudah ada → pakai biodata lama walau NISN dipakai", () =>
      expect(pilihBiodata({ idLama: "00000000-0000-0000-0000-000000000007", nisnDipakaiNim: "190101001" })).toEqual({
         aksi: "LAMA",
         id: "00000000-0000-0000-0000-000000000007",
      }));
   test("NIK baru, NISN bebas → biodata baru", () =>
      expect(pilihBiodata({ idLama: null, nisnDipakaiNim: null })).toEqual({ aksi: "BARU" }));
   test("NIK baru, NISN dipakai mahasiswa lain → gagal", () =>
      expect(pilihBiodata({ idLama: null, nisnDipakaiNim: "190101001" })).toEqual({
         aksi: "GAGAL",
         pesan: "NISN sudah dipakai mahasiswa lain (NIM 190101001) dengan NIK berbeda. Periksa NIK/NISN pendaftar.",
      }));
   test("NISN dipakai mahasiswa tanpa riwayat → gagal dengan tanda -", () =>
      expect(pilihBiodata({ idLama: null, nisnDipakaiNim: "" })).toEqual({
         aksi: "GAGAL",
         pesan: "NISN sudah dipakai mahasiswa lain (NIM -) dengan NIK berbeda. Periksa NIK/NISN pendaftar.",
      }));
});

describe("cakupanDariQuery", async () => {
   const { cakupanDariQuery } = await import("./aturan");
   test("string kosong → undefined", () => expect(cakupanDariQuery({ id_periode_pendaftaran: "", id_program_studi: "" })).toEqual({}));
   test("prodi diteruskan apa adanya", () =>
      expect(cakupanDariQuery({ id_periode_pendaftaran: "p", id_program_studi: P5 })).toEqual({
         id_periode_pendaftaran: "p",
         id_program_studi: P5,
      }));
});

describe("ringkasanDariHitungan", async () => {
   const { ringkasanDariHitungan } = await import("./aturan");
   test("siap = lunas ber-NIM dikurangi yang sudah jadi mahasiswa", () =>
      expect(ringkasanDariHitungan({ diterima: 10, belum_daftar_ulang: 3, menunggu_pembayaran: 2, lunas_ber_nim: 5, sudah: 4 })).toEqual({
         diterima: 10,
         belum_daftar_ulang: 3,
         menunggu_pembayaran: 2,
         siap: 1,
         sudah: 4,
      }));
   test("tidak pernah negatif", () =>
      expect(ringkasanDariHitungan({ diterima: 1, belum_daftar_ulang: 0, menunggu_pembayaran: 0, lunas_ber_nim: 0, sudah: 1 }).siap).toBe(
         0,
      ));
});
