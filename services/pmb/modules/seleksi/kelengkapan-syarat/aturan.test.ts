import { describe, expect, test } from "bun:test";
import {
   daftarKurang,
   filterDariQuery,
   kolomKurang,
   lingkupKelengkapan,
   POLA_CACHE_KELENGKAPAN,
   ringkasDariBaris,
   type BarisKelengkapanSql,
} from "./aturan";

const sql = (f: Parameters<typeof lingkupKelengkapan>[0]) => {
   const k = lingkupKelengkapan(f);
   return { jumlah: k.length, teks: k.map((x) => x.sql).join(" AND "), nilai: k.flatMap((x) => x.values) };
};

const lengkap: BarisKelengkapanSql = {
   id: "x",
   status: "SIAP_FINALISASI",
   bayar_ok: true,
   foto_ok: true,
   berkas_ok: true,
   ayah_ok: true,
   ibu_ok: true,
   pendidikan_ok: true,
   pilihan_ok: true,
   berkas_wajib: 2,
   berkas_terisi: 2,
   jumlah_pilihan: 2,
   pilihan_wajib: 2,
};

describe("filterDariQuery", () => {
   test("nilai asing dan kosong dibuang, search di-trim", () =>
      expect(filterDariQuery({ status: "X", kurang: "foto;DROP", sudah_dihubungi: "", search: "  ani " })).toEqual({ search: "ani" }));
   test("status, kurang, dan dihubungi valid dipakai", () =>
      expect(filterDariQuery({ status: "SIAP_FINALISASI", kurang: "berkas", sudah_dihubungi: "TIDAK" })).toEqual({
         status: "SIAP_FINALISASI",
         kurang: "berkas",
         sudah_dihubungi: "TIDAK",
      }));
});

describe("lingkupKelengkapan", () => {
   test("tanpa filter: hanya aktif", () => {
      const { jumlah, teks, nilai } = sql({});
      expect(jumlah).toBe(1);
      expect(teks).toContain("p.aktif = 'IYA'");
      expect(nilai).toEqual([]);
   });
   test("search meng-escape wildcard dan backslash", () => {
      const { nilai } = sql({ search: "50%_a\\" });
      expect(new Set(nilai)).toEqual(new Set(["%50\\%\\_a\\\\%"]));
   });
   test("periode, jenis program, dan dihubungi", () =>
      expect(sql({ id_periode_pendaftaran: "p", id_jenis_program: "j", sudah_dihubungi: "IYA" }).nilai).toEqual(["p", "j", "IYA"]));
});

describe("kolomKurang", () => {
   test("nama kolom dari peta tetap", () => expect(kolomKurang("pilihan").sql).toBe("k.pilihan_ok"));
});

describe("daftarKurang", () => {
   test("urut sesuai ITEM_KELENGKAPAN", () => expect(daftarKurang({ ...lengkap, pilihan_ok: false, foto_ok: false })).toEqual(["foto", "pilihan"]));
   test("jalur nasional tanpa pilihan tetap lengkap", () =>
      expect(daftarKurang({ ...lengkap, jumlah_pilihan: 0, pilihan_wajib: null })).toEqual([]));
});

describe("ringkasDariBaris", () => {
   test("null menjadi 0", () => {
      const r = ringkasDariBaris({ pendaftar: 5, belum_lengkap: 3, siap_finalisasi: 1, sudah_finalisasi: 1, belum_dihubungi: 2, kurang_foto: 2, kurang_bayar: null });
      expect(r).toEqual({
         pendaftar: 5,
         belum_lengkap: 3,
         siap_finalisasi: 1,
         sudah_finalisasi: 1,
         belum_dihubungi: 2,
         kurang: { bayar: 0, foto: 2, berkas: 0, ayah: 0, ibu: 0, pendidikan: 0, pilihan: 0 },
      });
   });
});

test("pola cache", () => expect(POLA_CACHE_KELENGKAPAN).toBe("GET:/seleksi/kelengkapan-syarat*"));
