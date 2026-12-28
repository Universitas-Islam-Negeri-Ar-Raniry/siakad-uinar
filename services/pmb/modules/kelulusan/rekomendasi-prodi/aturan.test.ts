import { describe, expect, test } from "bun:test";
import { POLA_CACHE_KELULUSAN, POLA_CACHE_REKOMENDASI, type Usulan } from "../aturan";
import { PESAN_KHUSUS_KLAIM_TANPA_SELEKSI } from "../../klaim-nasional/aturan";
import {
   alasanKunciRekomendasi,
   alasanTolakRekomendasi,
   barisRekomendasi,
   LABEL_STATUS_REKOMENDASI,
   rekomendasiKePilihan,
   rekomendasiPerProdi,
   rekomendasiTersimpan,
   ringkasRekomendasi,
   saringBaris,
   targetTerapkanSaran,
   urutkanBaris,
   type BarisRekomendasi,
} from "./aturan";

const P10 = "00000000-0000-0000-0000-000000000010";
const P20 = "00000000-0000-0000-0000-000000000020";
const P30 = "00000000-0000-0000-0000-000000000030";

const baris = (b: Partial<BarisRekomendasi>): BarisRekomendasi => ({
   id_pendaftar: "x",
   kode: "A1",
   nama: "Nama",
   nilai_akhir: null,
   peringkat: null,
   alasan: null,
   pilihan: [],
   saran: null,
   rekomendasi: null,
   diterima: null,
   id_jenis_program_periode_pendaftaran: "j",
   id_periode_pendaftaran: "per",
   jenis_program: "IPA",
   terkunci: false,
   ...b,
});

const lingkup = { id_jenis_program_periode_pendaftaran: "j", id_periode_pendaftaran: "per", jenis_program: "IPA", terkunci: false };

describe("rekomendasiTersimpan", () => {
   test("pilihan IYA dengan pilihan_ke terkecil", () =>
      expect(
         rekomendasiTersimpan([
            { id: "a", pilihan_ke: 2, id_program_studi: P20, nama: "B", rekomendasi: "IYA" },
            { id: "b", pilihan_ke: 1, id_program_studi: P10, nama: "A", rekomendasi: "TIDAK" },
         ]),
      ).toBe(P20));
   test("tanpa IYA → null", () =>
      expect(
         rekomendasiTersimpan([
            { id: "a", pilihan_ke: 1, id_program_studi: P10, nama: "A", rekomendasi: "TIDAK" },
            { id: "b", pilihan_ke: 2, id_program_studi: P20, nama: "B", rekomendasi: null },
         ]),
      ).toBeNull());
});

describe("rekomendasiKePilihan", () => {
   const pilihan = [
      { id: "a", pilihan_ke: 1, id_program_studi: P10 },
      { id: "b", pilihan_ke: 2, id_program_studi: P20 },
   ];
   test("prodi ganda: hanya pilihan_ke terkecil yang IYA", () =>
      expect(
         rekomendasiKePilihan(
            [
               { id: "c", pilihan_ke: 3, id_program_studi: P20 },
               ...pilihan,
            ],
            P20,
         ),
      ).toEqual([
         { id: "c", rekomendasi: "TIDAK" },
         { id: "a", rekomendasi: "TIDAK" },
         { id: "b", rekomendasi: "IYA" },
      ]));
   test("satu IYA di prodi yang dipilih", () =>
      expect(rekomendasiKePilihan(pilihan, P20)).toEqual([
         { id: "a", rekomendasi: "TIDAK" },
         { id: "b", rekomendasi: "IYA" },
      ]));
   test("null → semua TIDAK", () =>
      expect(rekomendasiKePilihan(pilihan, null)).toEqual([
         { id: "a", rekomendasi: "TIDAK" },
         { id: "b", rekomendasi: "TIDAK" },
      ]));
});

describe("barisRekomendasi", () => {
   const u: Usulan = { id_pendaftar: "p", nilai_akhir: 80, peringkat: 1, id_program_studi: P20, alasan: null };
   const p = {
      kode_pendaftar: "K1",
      nama_mahasiswa: "Budi",
      pilihan: [
         { id: "b", pilihan_ke: 2, id_program_studi: P20, nama: "B", rekomendasi: "TIDAK" as const, status_lulus: null, kuota: 3 },
         { id: "a", pilihan_ke: 1, id_program_studi: P10, nama: "A", rekomendasi: "IYA" as const, status_lulus: "DITERIMA" as const, kuota: null },
      ],
   };
   test("saran nonaktif → null; diterima dan rekomendasi dari pilihan", () => {
      const b = barisRekomendasi(u, p, { ...lingkup, saranAktif: false });
      expect(b.saran).toBeNull();
      expect(b.diterima).toBe(P10);
      expect(b.rekomendasi).toBe(P10);
      expect(b.pilihan.map((x) => x.pilihan_ke)).toEqual([1, 2]);
      expect(b.pilihan.map((x) => x.kuota)).toEqual([null, 3]);
      expect(b).toMatchObject({ id_pendaftar: "p", kode: "K1", nama: "Budi", nilai_akhir: 80, peringkat: 1, ...lingkup });
   });
   test("saran aktif → usulan", () => expect(barisRekomendasi(u, p, { ...lingkup, saranAktif: true }).saran).toBe(P20));
   test("terkunci ikut lingkup", () => expect(barisRekomendasi(u, p, { ...lingkup, terkunci: true, saranAktif: true }).terkunci).toBe(true));
});

describe("urutkanBaris", () => {
   test("peringkat naik, null di akhir urut kode numerik", () => {
      const rows = [baris({ kode: "A10" }), baris({ kode: "B", peringkat: 2 }), baris({ kode: "A2" }), baris({ kode: "C", peringkat: 1 })];
      expect(urutkanBaris(rows).map((r) => r.kode)).toEqual(["C", "B", "A2", "A10"]);
   });
});

describe("saringBaris", () => {
   const rows = [
      baris({ id_pendaftar: "1", nama: "budi santoso", pilihan: [{ pilihan_ke: 1, id_program_studi: P10, nama: "A" }, { pilihan_ke: 2, id_program_studi: P20, nama: "B" }], rekomendasi: P10, saran: P20 }),
      baris({ id_pendaftar: "2", nama: "Ani", kode: "K2", rekomendasi: P10, saran: null }),
      baris({ id_pendaftar: "3", nama: "Citra", rekomendasi: null, saran: P10 }),
   ];
   const ids = (r: BarisRekomendasi[]) => r.map((x) => x.id_pendaftar);
   test("prodi di pilihan mana pun", () => expect(ids(saringBaris(rows, { id_program_studi: P20 }))).toEqual(["1"]));
   test("status BELUM", () => expect(ids(saringBaris(rows, { status: "BELUM" }))).toEqual(["3"]));
   test("status SUDAH", () => expect(ids(saringBaris(rows, { status: "SUDAH" }))).toEqual(["1", "2"]));
   test("BEDA_SARAN tanpa saran null", () => expect(ids(saringBaris(rows, { status: "BEDA_SARAN" }))).toEqual(["1"]));
   test("search tidak peka huruf", () => {
      expect(ids(saringBaris(rows, { search: "BUDI" }))).toEqual(["1"]);
      expect(ids(saringBaris(rows, { search: "k2" }))).toEqual(["2"]);
   });
});

describe("ringkasan", () => {
   const rows = [baris({ rekomendasi: P10, saran: P10 }), baris({ rekomendasi: P10, saran: P20 }), baris({ saran: P10 }), baris({ rekomendasi: P20 }), baris({})];
   test("ringkasRekomendasi", () => expect(ringkasRekomendasi(rows.slice(0, 3).concat(rows[4]!))).toEqual({ peserta: 4, sudah: 2, belum: 2, beda_saran: 1 }));
   test("rekomendasiPerProdi", () => expect(rekomendasiPerProdi(rows)).toEqual(new Map([[P10, 2], [P20, 1]])));
});

describe("alasanTolakRekomendasi", () => {
   const a = { pilihan: [P10, P20], dibuka: [P10] };
   test("bukan pilihan", () => expect(alasanTolakRekomendasi({ ...a, id_program_studi: P30 })).toBe("Prodi bukan pilihan pendaftar."));
   test("tidak dibuka", () => expect(alasanTolakRekomendasi({ ...a, id_program_studi: P20 })).toBe("Prodi tidak dibuka pada jenis program ini."));
   test("sah", () => {
      expect(alasanTolakRekomendasi({ ...a, id_program_studi: P10 })).toBeNull();
      expect(alasanTolakRekomendasi({ ...a, id_program_studi: null })).toBeNull();
   });
});

describe("targetTerapkanSaran", () => {
   const rows = [
      { id_pendaftar: "a", saran: P10, rekomendasi: null },
      { id_pendaftar: "b", saran: P10, rekomendasi: P20 },
      { id_pendaftar: "c", saran: null, rekomendasi: P20 },
      { id_pendaftar: "d", saran: P10, rekomendasi: P10 },
   ];
   test("tanpa timpa: hanya yang belum ada rekomendasi dan bersaran", () => expect(targetTerapkanSaran(rows, false)).toEqual([{ id_pendaftar: "a", id_program_studi: P10 }]));
   test("dengan timpa: semua yang berbeda", () =>
      expect(targetTerapkanSaran(rows, true)).toEqual([
         { id_pendaftar: "a", id_program_studi: P10 },
         { id_pendaftar: "b", id_program_studi: P10 },
         { id_pendaftar: "c", id_program_studi: null },
      ]));
});

test("label status", () => expect(LABEL_STATUS_REKOMENDASI).toEqual({ SUDAH: "Sudah direkomendasikan", BELUM: "Belum direkomendasikan", BEDA_SARAN: "Berbeda dari saran sistem" }));
test("pola cache rekomendasi", () => expect(POLA_CACHE_KELULUSAN as readonly string[]).toContain("GET:/kelulusan/rekomendasi-prodi*"));

describe("alasanKunciRekomendasi", () => {
   test("terkunci pengumuman", () => expect(alasanKunciRekomendasi({ terkunci: true, khusus_klaim: "TIDAK" })).toBe("Rekomendasi terkunci karena kelulusan sudah diumumkan."));
   test("periode khusus klaim", () => expect(alasanKunciRekomendasi({ terkunci: false, khusus_klaim: "IYA" })).toBe(PESAN_KHUSUS_KLAIM_TANPA_SELEKSI));
   test("bebas", () => expect(alasanKunciRekomendasi({ terkunci: false, khusus_klaim: null })).toBeNull());
});

test("pola cache rekomendasi bersama", () => expect(POLA_CACHE_REKOMENDASI).toBe("GET:/kelulusan/rekomendasi-prodi*"));
