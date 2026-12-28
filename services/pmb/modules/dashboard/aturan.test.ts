import { describe, expect, test } from "bun:test";
import { daftarJadwal, hariIniJakarta, isiHariKosong, persenKuota, pilihPeriodeDefault, tentukanTahap } from "./aturan";

const jadwal = {
   tanggal_mulai: "2026-12-01",
   tanggal_berakhir: "2026-12-10",
   tanggal_akhir_finalisasi: "2026-12-12",
   tanggal_akhir_perbaikan_berkas: "2026-12-19",
   tanggal_pengumuman: "2026-12-24",
   tanggal_awal_daftar_ulang: "2026-12-26",
   tanggal_akhir_daftar_ulang: "2027-01-05",
};

describe("tentukanTahap", () => {
   test("sebelum mulai", () =>
      expect(tentukanTahap(jadwal, "2026-11-30")).toEqual({
         kode: "BELUM_MULAI",
         label: "Belum dimulai",
         batas: "2026-12-01",
         sisa_hari: 1,
      }));
   test("hari terakhir pendaftaran inklusif", () => expect(tentukanTahap(jadwal, "2026-12-10").kode).toBe("PENDAFTARAN"));
   test("perbaikan berkas, sisa 5 hari", () =>
      expect(tentukanTahap(jadwal, "2026-12-14")).toMatchObject({ kode: "PERBAIKAN_BERKAS", batas: "2026-12-19", sisa_hari: 5 }));
   test("tanpa tanggal perbaikan → langsung menunggu pengumuman", () =>
      expect(tentukanTahap({ ...jadwal, tanggal_akhir_perbaikan_berkas: null }, "2026-12-14")).toMatchObject({
         kode: "MENUNGGU_PENGUMUMAN",
         batas: "2026-12-24",
      }));
   test("tanpa tanggal pengumuman → menuju daftar ulang", () =>
      expect(tentukanTahap({ ...jadwal, tanggal_pengumuman: null }, "2026-12-20")).toMatchObject({
         kode: "MENUJU_DAFTAR_ULANG",
         label: "Menuju daftar ulang",
         batas: "2026-12-26",
         sisa_hari: 6,
      }));
   test("hari pengumuman masih menunggu pengumuman", () =>
      expect(tentukanTahap(jadwal, "2026-12-24")).toMatchObject({ kode: "MENUNGGU_PENGUMUMAN", sisa_hari: 0 }));
   test("setelah pengumuman, sebelum daftar ulang → menuju daftar ulang, sisa hari tidak negatif", () =>
      expect(tentukanTahap(jadwal, "2026-12-25")).toMatchObject({ kode: "MENUJU_DAFTAR_ULANG", batas: "2026-12-26", sisa_hari: 1 }));
   test("daftar ulang", () => expect(tentukanTahap(jadwal, "2027-01-05").kode).toBe("DAFTAR_ULANG"));
   test("selesai", () =>
      expect(tentukanTahap(jadwal, "2027-01-06")).toEqual({ kode: "SELESAI", label: "Selesai", batas: null, sisa_hari: null }));
});

test("daftarJadwal melewati tanggal null dan urut", () => {
   const hasil = daftarJadwal({ ...jadwal, tanggal_pengumuman: null });
   expect(hasil.map((j) => j.tanggal)).toEqual(["2026-12-01", "2026-12-10", "2026-12-12", "2026-12-19", "2026-12-26", "2027-01-05"]);
});

test("isiHariKosong: 14 baris urut naik, hari kosong 0", () => {
   const hasil = isiHariKosong(
      [
         { tanggal: "2026-12-14", jumlah: 5 },
         { tanggal: "2026-12-10", jumlah: 2 },
      ],
      "2026-12-14",
   );
   expect(hasil).toHaveLength(14);
   expect(hasil[0]).toEqual({ tanggal: "2026-12-01", jumlah: 0 });
   expect(hasil.at(-1)).toEqual({ tanggal: "2026-12-14", jumlah: 5 });
   expect(hasil.find((h) => h.tanggal === "2026-12-10")?.jumlah).toBe(2);
});

test("isiHariKosong: tanpa data → semua 0", () => expect(isiHariKosong([], "2026-12-14").every((h) => h.jumlah === 0)).toBe(true));

describe("persenKuota", () => {
   test("normal dibulatkan 1 desimal", () => expect(persenKuota(1, 3)).toBe(33.3));
   test("kuota null", () => expect(persenKuota(5, null)).toBeNull());
   test("kuota 0", () => expect(persenKuota(5, 0)).toBeNull());
});

test("hariIniJakarta memakai UTC+7", () => expect(hariIniJakarta(new Date("2026-12-14T18:00:00Z"))).toBe("2026-12-15"));

describe("pilihPeriodeDefault", () => {
   const selesai = {
      id: "lama",
      jadwal: {
         ...jadwal,
         tanggal_mulai: "2026-06-01",
         tanggal_berakhir: "2026-06-07",
         tanggal_akhir_finalisasi: "2026-06-08",
         tanggal_akhir_perbaikan_berkas: null,
         tanggal_pengumuman: null,
         tanggal_awal_daftar_ulang: "2026-06-10",
         tanggal_akhir_daftar_ulang: "2026-06-20",
      },
   };
   const berjalan = { id: "berjalan", jadwal };
   test("lewati periode yang sudah selesai, pilih yang berjalan", () =>
      expect(pilihPeriodeDefault([selesai, berjalan], "2026-12-14")?.id).toBe("berjalan"));
   test("tidak ada yang berjalan → yang pertama", () => expect(pilihPeriodeDefault([selesai], "2026-12-14")?.id).toBe("lama"));
   test("kosong → null", () => expect(pilihPeriodeDefault([], "2026-12-14")).toBeNull());
});
