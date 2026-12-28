import { expect, test } from "bun:test";
import {
   filterDariUrl,
   indeksTahap,
   labelBulan,
   persenDari,
   persenWajar,
   gabungProses,
   labelPembanding,
   queryLingkup,
   tabDariUrl,
   tautanPendaftar,
   teksTahap,
   provinsiDariUrl,
   ortuDariUrl,
   rentangMinggu,
   langkahWarna,
   ubahFilter,
   urutAntrian,
} from "./utils";

test("tautan antrian membawa periode, status, dan aktif", () =>
   expect(tautanPendaftar({ id_periode: 20261 }, "PERLU_VERIFIKASI")).toBe(
      "/pendaftar?id_periode=20261&status_verifikasi_berkas=PERLU_VERIFIKASI&aktif=IYA",
   ));

test("tautan antrian hanya memuat gelombang dan jalur yang terisi", () =>
   expect(tautanPendaftar({ id_periode: 20261, id_gelombang: "g1", id_jalur_pendaftaran: 2 }, "MENUNGGU_PERBAIKAN")).toBe(
      "/pendaftar?id_periode=20261&id_gelombang=g1&id_jalur_pendaftaran=2&status_verifikasi_berkas=MENUNGGU_PERBAIKAN&aktif=IYA",
   ));

const antrian = { perlu_verifikasi: 3, menunggu_perbaikan: 2, foto_menunggu: 1, daftar_ulang_belum_lunas: 4 };

test("urutan antrian normal", () =>
   expect(urutAntrian(antrian, "PERBAIKAN_BERKAS").map((item) => item.kode)).toEqual([
      "perlu_verifikasi",
      "menunggu_perbaikan",
      "foto_menunggu",
      "daftar_ulang_belum_lunas",
   ]));

test("tahap daftar ulang: daftar ulang naik ke atas", () =>
   expect(urutAntrian(antrian, "DAFTAR_ULANG")[0]).toMatchObject({ kode: "daftar_ulang_belum_lunas", jumlah: 4 }));

test("teksTahap dengan batas dan sisa hari", () =>
   expect(teksTahap({ kode: "PERBAIKAN_BERKAS", label: "Perbaikan berkas", batas: "2026-12-19", sisa_hari: 5 }, (t) => t)).toBe(
      "Perbaikan berkas · berakhir 2026-12-19 (5 hari lagi)",
   ));

test("teksTahap selesai tanpa batas", () =>
   expect(teksTahap({ kode: "SELESAI", label: "Selesai", batas: null, sisa_hari: null }, (t) => t)).toBe("Selesai"));

test("teksTahap batas hari ini", () =>
   expect(teksTahap({ kode: "DAFTAR_ULANG", label: "Daftar ulang", batas: "2026-12-14", sisa_hari: 0 }, (t) => t)).toBe(
      "Daftar ulang · berakhir 2026-12-14 (hari ini)",
   ));

test("teksTahap menuju daftar ulang", () =>
   expect(teksTahap({ kode: "MENUJU_DAFTAR_ULANG", label: "Menuju daftar ulang", batas: "2026-12-26", sisa_hari: 1 }, (t) => t)).toBe(
      "Menuju daftar ulang · daftar ulang dibuka 2026-12-26 (1 hari lagi)",
   ));

test("tabDariUrl membaca tab yang dikenal dari hash", () => expect(tabDariUrl("#wilayah")).toBe("wilayah"));

test("tabDariUrl hash tak dikenal, kosong, atau query ?tab= jatuh ke statistik", () => {
   expect(tabDariUrl("#x")).toBe("statistik");
   expect(tabDariUrl("")).toBe("statistik");
   expect(tabDariUrl("?tab=wilayah")).toBe("statistik");
});

test("queryLingkup tidak mengirim key kosong", () =>
   expect(queryLingkup({ periode: "20261", gelombang: "", jalur: "3" })).toEqual({ id_periode: "20261", id_jalur_pendaftaran: "3" }));

test("filterDariUrl membaca periode, gelombang, jalur", () => {
   expect(filterDariUrl("?periode=20261&jalur=3")).toEqual({ periode: "20261", gelombang: "", jalur: "3" });
   expect(filterDariUrl("")).toEqual({ periode: "", gelombang: "", jalur: "" });
});

test("ubahFilter: ganti periode menghapus gelombang, jalur dan tab tetap", () =>
   expect(ubahFilter("tab=wilayah&periode=1&gelombang=g1&jalur=3", "periode", "2").toString()).toBe("tab=wilayah&periode=2&jalur=3"));

test("ubahFilter: ganti jalur mempertahankan gelombang", () =>
   expect(ubahFilter("periode=1&gelombang=g1", "jalur", "3").toString()).toBe("periode=1&gelombang=g1&jalur=3"));

test("ubahFilter: nilai kosong menghapus key", () =>
   expect(ubahFilter("periode=1&tab=funnel", "periode", "").toString()).toBe("tab=funnel"));

test("labelBulan: YYYY-MM jadi singkatan bulan Indonesia", () => {
   expect(labelBulan("2026-12")).toBe("Des 2026");
   expect(labelBulan("2027-01")).toBe("Jan 2027");
   expect(labelBulan("2026-05")).toBe("Mei 2026");
});

test("labelBulan: format tak dikenal dikembalikan apa adanya", () => {
   expect(labelBulan("abc")).toBe("abc");
   expect(labelBulan("2026-13")).toBe("2026-13");
});

test("indeksTahap memetakan tahap ke stepper 5 langkah", () => {
   expect(indeksTahap("BELUM_MULAI")).toBe(-1);
   expect(indeksTahap("PENDAFTARAN")).toBe(0);
   expect(indeksTahap("PERBAIKAN_BERKAS")).toBe(2);
   expect(indeksTahap("MENUNGGU_PENGUMUMAN")).toBe(3);
   expect(indeksTahap("MENUJU_DAFTAR_ULANG")).toBe(4);
   expect(indeksTahap("DAFTAR_ULANG")).toBe(4);
   expect(indeksTahap("SELESAI")).toBe(5);
});

test("persenDari: 1 desimal, penyebut 0 → null", () => {
   expect(persenDari(980, 1240)).toBe(79);
   expect(persenDari(1, 3)).toBe(33.3);
   expect(persenDari(5, 0)).toBeNull();
});

test("labelPembanding: periode akademik yang sama tahun lalu", () => {
   expect(labelPembanding(20262)).toBe("2025/2026 Genap");
   expect(labelPembanding(20261)).toBe("2025/2026 Ganjil");
});

const langkahProses = (kode: string, jumlah: number, persen_total: number | null, berhenti = 0) => ({
   kode,
   label: kode,
   jumlah,
   persen_total,
   berhenti,
});

test("gabungProses menyejajarkan utama dan pembanding per langkah", () => {
   const utama = [langkahProses("peminat", 10, 100), langkahProses("pendaftar", 8, 80, 2)];
   const lalu = [langkahProses("peminat", 20, 100), langkahProses("pendaftar", 5, 25, 15)];
   expect(gabungProses(utama, lalu)).toEqual([
      { kode: "peminat", label: "peminat", utama: 10, pembanding: 20, persenUtama: 100, persenPembanding: 100 },
      { kode: "pendaftar", label: "pendaftar", utama: 8, pembanding: 5, persenUtama: 80, persenPembanding: 25 },
   ]);
});

test("gabungProses tanpa pembanding: pembanding null", () => {
   const [baris] = gabungProses([langkahProses("peminat", 3, 100)], null);
   expect(baris.pembanding).toBeNull();
   expect(baris.persenPembanding).toBeNull();
});

test("ubahFilter: ganti periode juga menghapus provinsi", () =>
   expect(ubahFilter("tab=wilayah&periode=1&provinsi=p1&jalur=3", "periode", "2").toString()).toBe("tab=wilayah&periode=2&jalur=3"));

test("ubahFilter: ganti provinsi mempertahankan filter lain", () =>
   expect(ubahFilter("tab=wilayah&periode=1", "provinsi", "p1").toString()).toBe("tab=wilayah&periode=1&provinsi=p1"));

test("provinsiDariUrl: kosong bila tidak ada", () => {
   expect(provinsiDariUrl("tab=wilayah&provinsi=p1")).toBe("p1");
   expect(provinsiDariUrl("tab=wilayah")).toBe("");
});

test("langkahWarna: linear 1..5 menurut jumlah terbesar", () => {
   expect([0, 20, 40, 60, 80, 100].map((n) => langkahWarna(n, 100))).toEqual([1, 2, 3, 4, 5, 5]);
   expect(langkahWarna(1, 100)).toBe(1);
});

test("langkahWarna: semua nol atau max 0 → langkah 1", () => {
   expect(langkahWarna(0, 0)).toBe(1);
   expect(langkahWarna(5, 0)).toBe(1);
});

test("ortuDariUrl: ayah|ibu|wali, bawaan dan nilai asing → ayah", () => {
   expect(ortuDariUrl("tab=orang-tua&ortu=ibu")).toBe("ibu");
   expect(ortuDariUrl("ortu=wali")).toBe("wali");
   expect(ortuDariUrl("ortu=ayah")).toBe("ayah");
   expect(ortuDariUrl("tab=orang-tua")).toBe("ayah");
   expect(ortuDariUrl("ortu=kakek")).toBe("ayah");
});

test("persenWajar: > 100 jadi null, selain itu apa adanya", () => {
   expect(persenWajar(100)).toBe(100);
   expect(persenWajar(100.1)).toBeNull();
   expect(persenWajar(250)).toBeNull();
   expect(persenWajar(0)).toBe(0);
   expect(persenWajar(null)).toBeNull();
});

test("rentangMinggu: satu bulan, lintas bulan, lintas tahun", () => {
   expect(rentangMinggu("2026-12-14")).toBe("14–20 Des 2026");
   expect(rentangMinggu("2026-11-30")).toBe("30 Nov – 6 Des 2026");
   expect(rentangMinggu("2026-12-28")).toBe("28 Des 2026 – 3 Jan 2027");
});
