import { expect, test } from "bun:test";
import { awalTujuhHari, isiHariKosong, susunPeringatan, type KlienDenganKunci } from "./aturan";

// 26 Des 2026 pukul 06.00 WIB, masih 25 Des di UTC.
const kini = new Date("2026-12-25T23:00:00Z");

// Tanggal berupa teks ISO, seperti yang dikembalikan client di prisma/prisma.ts.
const kunci = (kedaluwarsa: string | null, awalan = "a1b2c3d4") => ({
   awalan,
   dicabut_pada: null,
   kedaluwarsa_pada: kedaluwarsa === null ? null : new Date(kedaluwarsa).toISOString(),
});

const klien = (ubahan: Partial<KlienDenganKunci> = {}): KlienDenganKunci => ({
   id: "1",
   nama: "Perpustakaan",
   aktif: "IYA",
   api_kunci: [kunci(null)],
   ...ubahan,
});

const jenis = (daftar: KlienDenganKunci[]) => susunPeringatan(daftar, kini).map((item) => item.jenis);

test("tujuh hari dihitung dari tengah malam WIB, termasuk hari ini", () => {
   expect(awalTujuhHari(kini).toISOString()).toBe("2026-12-19T17:00:00.000Z");
});

test("hari tanpa permintaan tetap muncul sebagai 0", () => {
   const hasil = isiHariKosong([{ tanggal: "2026-12-26", berhasil: 5, ditolak: 2, galat: 1 }], kini);

   expect(hasil).toHaveLength(7);
   expect(hasil[0]).toEqual({ tanggal: "2026-12-20", berhasil: 0, ditolak: 0, galat: 0 });
   expect(hasil[6]).toEqual({ tanggal: "2026-12-26", berhasil: 5, ditolak: 2, galat: 1 });
});

test("key tanpa batas waktu dan key yang masih lama tidak diperingatkan", () => {
   expect(jenis([klien(), klien({ api_kunci: [kunci("2027-06-01T00:00:00Z")] })])).toEqual([]);
});

test("key diperingatkan mulai 30 hari sebelum kedaluwarsa", () => {
   expect(jenis([klien({ api_kunci: [kunci("2027-01-24T23:00:00Z")] })])).toEqual(["KEY_SEGERA"]);
   expect(jenis([klien({ api_kunci: [kunci("2027-01-24T23:00:01Z")] })])).toEqual([]);
});

test("key lewat masa diperingatkan bila aplikasi masih punya key lain", () => {
   const hasil = susunPeringatan([klien({ api_kunci: [kunci("2026-12-01T00:00:00Z", "lama0000"), kunci(null)] })], kini);

   expect(hasil).toHaveLength(1);
   expect(hasil[0]).toMatchObject({ jenis: "KEY_LEWAT", awalan: "lama0000", id_aplikasi: "1" });
});

test("aplikasi tanpa key yang berlaku cukup satu peringatan", () => {
   expect(jenis([klien({ api_kunci: [] })])).toEqual(["TANPA_KEY"]);
   expect(jenis([klien({ api_kunci: [kunci("2026-12-01T00:00:00Z"), kunci("2026-12-02T00:00:00Z")] })])).toEqual(["TANPA_KEY"]);
});

test("aplikasi nonaktif tidak diperingatkan", () => {
   expect(jenis([klien({ aktif: "TIDAK", api_kunci: [] })])).toEqual([]);
});

test("peringatan terberat lebih dulu, lalu yang paling cepat kedaluwarsa", () => {
   const hasil = susunPeringatan(
      [
         klien({ id: "1", api_kunci: [kunci("2027-01-10T00:00:00Z"), kunci("2026-12-30T00:00:00Z", "cepat000")] }),
         klien({ id: "2", api_kunci: [] }),
      ],
      kini,
   );

   expect(hasil.map((item) => item.awalan)).toEqual([null, "cepat000", "a1b2c3d4"]);
});
