import { describe, expect, test } from "bun:test";
import { keputusanAwal, prodiMelebihiKuota, type DataKelulusan, type UsulanKelulusan } from "./keputusan";

const PRODI_10 = "00000000-0000-0000-0000-000000000010";
const PRODI_20 = "00000000-0000-0000-0000-000000000020";
const PRODI_30 = "00000000-0000-0000-0000-000000000030";

const data = (ditetapkan: boolean): DataKelulusan => ({
   jenis_program: "IPA",
   ditetapkan: ditetapkan ? { pada: "2026-12-16T00:00:00Z", oleh: "admin" } : null,
   terkunci: false,
   tanggal_pengumuman: null,
   bobot_total: 100,
   belum_termasuk_penetapan: 0,
   nilai_berubah_sesudah_penetapan: 0,
   prodi: [],
   usulan: [],
});

const usulan = (u: Partial<UsulanKelulusan>): UsulanKelulusan => ({
   id_pendaftar: "p",
   kode: "K",
   nama: "N",
   nilai_akhir: 80,
   peringkat: 1,
   id_program_studi: PRODI_10,
   alasan: null,
   pilihan: [],
   keputusan_tersimpan: null,
   cadangan: false,
   rekomendasi: null,
   ...u,
});

describe("keputusanAwal", () => {
   test("belum ditetapkan: rekomendasi didahulukan", () => expect(keputusanAwal(data(false), usulan({ rekomendasi: PRODI_20 }), false).id_program_studi).toBe(PRODI_20));
   test("belum ditetapkan tanpa rekomendasi: usulan", () => expect(keputusanAwal(data(false), usulan({}), false).id_program_studi).toBe(PRODI_10));
   test("sudah ditetapkan: hasil tersimpan", () =>
      expect(keputusanAwal(data(true), usulan({ rekomendasi: PRODI_20, keputusan_tersimpan: PRODI_30, cadangan: true }), false)).toEqual({ id_program_studi: PRODI_30, cadangan: true }));
   test("hitung ulang usulan: rekomendasi didahulukan", () =>
      expect(keputusanAwal(data(true), usulan({ rekomendasi: PRODI_20, keputusan_tersimpan: PRODI_30 }), true)).toEqual({ id_program_studi: PRODI_20, cadangan: false }));
});

test("prodiMelebihiKuota", () => {
   const prodi = [
      { id_program_studi: PRODI_10, nama: "A", kuota: 1, diterima: 0 },
      { id_program_studi: PRODI_20, nama: "B", kuota: null, diterima: 0 },
      { id_program_studi: PRODI_30, nama: "C", kuota: 2, diterima: 0 },
   ];
   expect(prodiMelebihiKuota(prodi, new Map([[PRODI_10, 2], [PRODI_20, 9], [PRODI_30, 2]]))).toEqual(["A"]);
});
