import { describe, expect, test } from "bun:test";
import type { JadwalPeriode } from "./aturan";
import { BATAS_IPK, LABEL_IPK } from "./tab/perguruan-tinggi";
import { BATAS_NILAI, LABEL_NILAI } from "./tab/seleksi";
import { bucket, isiEmber, kelompokkanAsal, kunciEmber, LANGKAH_PROSES, normalQueryAsal, periodePembanding, persen, pilihPeriodeAkademikDefault, potongTop, susunProses } from "./bantu";

const jadwal = (mulai: string, berakhir: string, daftarUlang = "2026-12-30"): JadwalPeriode => ({
   tanggal_mulai: mulai,
   tanggal_berakhir: berakhir,
   tanggal_akhir_finalisasi: berakhir,
   tanggal_akhir_perbaikan_berkas: null,
   tanggal_pengumuman: null,
   tanggal_awal_daftar_ulang: daftarUlang,
   tanggal_akhir_daftar_ulang: daftarUlang,
});

describe("persen", () => {
   test("1 desimal", () => expect(persen(1, 3)).toBe(33.3));
   test("penyebut 0 jadi null", () => expect(persen(5, 0)).toBeNull());
});

describe("potongTop", () => {
   test("urut turun, sisa jadi Lainnya", () => {
      expect(
         potongTop(
            [
               { label: "a", jumlah: 1 },
               { label: "b", jumlah: 5 },
               { label: "c", jumlah: 3 },
            ],
            2,
         ),
      ).toEqual([
         { label: "b", jumlah: 5 },
         { label: "c", jumlah: 3 },
         { label: "Lainnya", jumlah: 1 },
      ]);
   });
   test("tanpa sisa tidak ada Lainnya", () => {
      expect(potongTop([{ label: "a", jumlah: 1 }], 2)).toEqual([{ label: "a", jumlah: 1 }]);
   });
});

describe("bucket", () => {
   test("batas bawah inklusif", () => {
      expect(bucket([2.9, 3.1, 3.4, 3.9], [3, 3.5], ["<3", "3–3,5", ">3,5"])).toEqual([
         { label: "<3", jumlah: 1 },
         { label: "3–3,5", jumlah: 2 },
         { label: ">3,5", jumlah: 1 },
      ]);
   });
   test("nilai tepat di batas masuk bucket di atasnya", () => {
      const label = ["<50", "50–60", "60–70", "70–80", "80–90", ">90"];
      const hasil = bucket([49.99, 50, 90], [50, 60, 70, 80, 90], label);
      expect(hasil.find((b) => b.label === "<50")?.jumlah).toBe(1);
      expect(hasil.find((b) => b.label === "50–60")?.jumlah).toBe(1);
      expect(hasil.find((b) => b.label === ">90")?.jumlah).toBe(1);
   });
   test("IPK 3,00 masuk 3,00–3,25", () => {
      const hasil = bucket([3, 2.99], [3, 3.25, 3.5, 3.75], ["<3,00", "3,00–3,25", "3,26–3,50", "3,51–3,75", ">3,75"]);
      expect(hasil[0].jumlah).toBe(1);
      expect(hasil[1].jumlah).toBe(1);
   });
   test("kosong semua 0", () => {
      expect(bucket([], [3], ["a", "b"])).toEqual([
         { label: "a", jumlah: 0 },
         { label: "b", jumlah: 0 },
      ]);
   });
});

describe("pilihPeriodeAkademikDefault", () => {
   test("pilih yang berjalan", () => {
      const hariIni = "2026-12-14";
      expect(
         pilihPeriodeAkademikDefault(
            [
               { id_periode: 20261, jadwal: jadwal("2026-01-01", "2026-02-01", "2026-03-01") },
               { id_periode: 20262, jadwal: jadwal("2026-12-01", "2026-12-20") },
            ],
            hariIni,
         ),
      ).toBe(20262);
   });
   test("kosong null", () => expect(pilihPeriodeAkademikDefault([], "2026-12-14")).toBeNull());
});

describe("label histogram sesuai batas bawah inklusif", () => {
   test("IPK 3,25 → 3,25–3,49 dan 3,00 → 3,00–3,24", () => {
      const hasil = bucket([3, 3.25, 3.75], BATAS_IPK, LABEL_IPK);
      expect(hasil.map((b) => b.label)).toEqual(["<3,00", "3,00–3,24", "3,25–3,49", "3,50–3,74", "≥3,75"]);
      expect(hasil.map((b) => b.jumlah)).toEqual([0, 1, 1, 0, 1]);
   });
   test("nilai 90 → ≥90", () => {
      const hasil = bucket([90], BATAS_NILAI, LABEL_NILAI);
      expect(hasil.at(-1)).toEqual({ label: "≥90", jumlah: 1 });
   });
});

describe("periodePembanding", () => {
   test("id_periode − 10", () => {
      expect(periodePembanding(20262)).toBe(20252);
   });
});

describe("susunProses", () => {
   const baris = { peminat: 2, pendaftar: 8, biodata: 7, finalisasi: 6, seleksi: 5, lulus: 4, daftar_ulang: 3, nim: 9 };
   test("urutan 8 langkah", () => {
      expect(LANGKAH_PROSES.map((l) => l.kode)).toEqual(["peminat", "pendaftar", "biodata", "finalisasi", "seleksi", "lulus", "daftar_ulang", "nim"]);
   });
   test("persen terhadap total akun (peminat + pendaftar) dan berhenti mulai setelah Pendaftar", () => {
      const langkah = susunProses(baris);
      expect(langkah[0]).toMatchObject({ label: "Peminat", jumlah: 2, persen_total: 20, berhenti: 0 });
      expect(langkah[1]).toMatchObject({ jumlah: 8, persen_total: 80, berhenti: 0 });
      expect(langkah[2]).toMatchObject({ jumlah: 7, persen_total: 70, berhenti: 1 });
      expect(langkah.every((l) => l.berhenti >= 0)).toBe(true);
      expect(langkah[7].berhenti).toBe(0);
   });
   test("total 0 → persen null", () => {
      const nol = { peminat: 0, pendaftar: 0, biodata: 0, finalisasi: 0, seleksi: 0, lulus: 0, daftar_ulang: 0, nim: 0 };
      expect(susunProses(nol).every((l) => l.persen_total === null)).toBe(true);
   });
});

describe("kunciEmber", () => {
   test("harian, mingguan (Senin ISO), bulanan", () => {
      expect(kunciEmber("2026-12-16", "harian")).toBe("2026-12-16");
      expect(kunciEmber("2026-12-16", "mingguan")).toBe("2026-12-14");
      expect(kunciEmber("2026-12-20", "mingguan")).toBe("2026-12-14");
      expect(kunciEmber("2026-12-21", "mingguan")).toBe("2026-12-21");
      expect(kunciEmber("2026-12-16", "bulanan")).toBe("2026-12");
   });
});

describe("isiEmber", () => {
   test("bulanan: ember kosong terisi 0", () => {
      const hasil = isiEmber([{ ember: "2026-08", a: 2 }, { ember: "2026-10", a: 3 }], ["a"], "2026-08-03", "2026-10-20", "bulanan", "jumlah");
      expect(hasil.map((h) => h.a)).toEqual([2, 0, 3]);
      expect(hasil.map((h) => h.label)).toEqual(["Agu 2026", "Sep 2026", "Okt 2026"]);
   });
   test("kumulatif tidak turun", () => {
      const hasil = isiEmber([{ ember: "2026-08", a: 2 }, { ember: "2026-10", a: 3 }], ["a"], "2026-08-03", "2026-10-20", "bulanan", "kumulatif");
      expect(hasil.map((h) => h.a)).toEqual([2, 2, 5]);
   });
   test("label bulanan, mingguan, harian", () => {
      expect(isiEmber([], ["a"], "2026-12-14", "2026-12-14", "bulanan", "jumlah")[0].label).toBe("Des 2026");
      expect(isiEmber([], ["a"], "2026-12-14", "2026-12-14", "mingguan", "jumlah")[0]).toMatchObject({ ember: "2026-12-14", label: "Mg 51 2026" });
      expect(isiEmber([], ["a"], "2026-12-14", "2026-12-14", "harian", "jumlah")[0].label).toBe("14 Des");
   });
   test("minggu lintas tahun: 2026-12-28 s.d. 2027-01-03 = Mg 53 2026", () => {
      const hasil = isiEmber([], ["a"], "2026-12-28", "2027-01-03", "mingguan", "jumlah");
      expect(hasil).toHaveLength(1);
      expect(hasil[0].label).toBe("Mg 53 2026");
      expect(isiEmber([], ["a"], "2024-12-30", "2024-12-30", "mingguan", "jumlah")[0].label).toBe("Mg 1 2025");
      expect(isiEmber([], ["a"], "2027-01-01", "2027-01-01", "mingguan", "jumlah")[0].ember).toBe("2026-12-28");
      expect(isiEmber([], ["a"], "2021-01-03", "2021-01-03", "mingguan", "jumlah")[0].label).toBe("Mg 53 2020");
   });
   test("ember di luar rentang diabaikan; dari > sampai → []", () => {
      const hasil = isiEmber([{ ember: "2026-07", a: 9 }, { ember: "2026-08", a: 1 }], ["a"], "2026-08-01", "2026-08-31", "bulanan", "jumlah");
      expect(hasil.map((h) => h.a)).toEqual([1]);
      expect(isiEmber([], ["a"], "2026-12-20", "2026-12-14", "harian", "jumlah")).toEqual([]);
   });
});

describe("normalQueryAsal", () => {
   test("bawaan kab_kota, 3, filter kosong", () =>
      expect(normalQueryAsal({})).toEqual({ jenis: "kab_kota", jumlah: 3, id_provinsi: "", id_kab_kota: "" }));
   test("nilai valid dipakai; jumlah string dari querystring", () =>
      expect(normalQueryAsal({ jenis: "sekolah", jumlah: "10", id_provinsi: "110000", id_kab_kota: "116000" })).toEqual({
         jenis: "sekolah",
         jumlah: 10,
         id_provinsi: "110000",
         id_kab_kota: "116000",
      }));
   test("nilai tak valid jatuh ke bawaan", () =>
      expect(normalQueryAsal({ jenis: "negara", jumlah: "7" })).toEqual({
         jenis: "kab_kota",
         jumlah: 3,
         id_provinsi: "",
         id_kab_kota: "",
      }));
   test("jumlah angka (hasil coerce ajv) dipakai", () => expect(normalQueryAsal({ jumlah: 5 }).jumlah).toBe(5));
   test("jumlah & jenis angka/teks bersama", () => {
      const q = normalQueryAsal({ jumlah: 10, jenis: "provinsi" });
      expect(q.jumlah).toBe(10);
      expect(q.jenis).toBe("provinsi");
   });
   test("jumlah teks dengan spasi dipangkas", () => expect(normalQueryAsal({ jumlah: " 5 " }).jumlah).toBe(5));
   test("kab/kota tanpa provinsi diabaikan", () => expect(normalQueryAsal({ id_kab_kota: "116000" }).id_kab_kota).toBe(""));
});

describe("kelompokkanAsal", () => {
   test("kelompok per prodi, urutan dipertahankan", () =>
      expect(
         kelompokkanAsal([
            { id_prodi: "00000000-0000-0000-0000-000000000002", label: "KOTA BANDA ACEH", jumlah: 3 },
            { id_prodi: "00000000-0000-0000-0000-000000000001", label: "KAB. PIDIE", jumlah: 4 },
            { id_prodi: "00000000-0000-0000-0000-000000000002", label: "Lain-lain", jumlah: 1 },
         ]),
      ).toEqual([
         {
            id_prodi: "00000000-0000-0000-0000-000000000002",
            items: [
               { label: "KOTA BANDA ACEH", jumlah: 3 },
               { label: "Lain-lain", jumlah: 1 },
            ],
         },
         { id_prodi: "00000000-0000-0000-0000-000000000001", items: [{ label: "KAB. PIDIE", jumlah: 4 }] },
      ]));
   test("kosong → []", () => expect(kelompokkanAsal([])).toEqual([]));
});
