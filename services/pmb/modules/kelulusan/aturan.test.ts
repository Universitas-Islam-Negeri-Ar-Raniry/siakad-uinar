import { describe, expect, test } from "bun:test";
import {
   keputusanKePilihan,
   keputusanProdiTidakDibuka,
   pendaftarNilaiBerubah,
   persentaseLebihDuaDesimal,
   totalBobot,
   kunciKelulusan,
   nilaiAkhir,
   POLA_CACHE_KELULUSAN,
   prodiTanpaKuota,
   statusPengumuman,
   usulanKelulusan,
   type PendaftarUsulan,
   type TahapanBernilai,
} from "./aturan";

const A: TahapanBernilai = { id_jadwal: "a", nama: "A", persentase: 60, wajib: true };
const B: TahapanBernilai = { id_jadwal: "b", nama: "B", persentase: 40, wajib: true };

describe("nilaiAkhir", () => {
   test("berbobot", () => {
      expect(
         nilaiAkhir(
            [A, B],
            [
               { id_jadwal: "a", hadir: true, nilai: 80 },
               { id_jadwal: "b", hadir: true, nilai: 90.5 },
            ],
         ),
      ).toEqual({ nilai: 84.2, alasan: null });
   });
   test("tidak hadir wajib", () => {
      expect(nilaiAkhir([A], [{ id_jadwal: "a", hadir: false, nilai: null }])).toEqual({ nilai: null, alasan: "Tidak hadir: A" });
   });
   test("tidak hadir tidak wajib dapat 0", () => {
      const a = { ...A, persentase: 50 };
      const b = { ...B, persentase: 50, wajib: false };
      expect(
         nilaiAkhir(
            [a, b],
            [
               { id_jadwal: "a", hadir: true, nilai: 80 },
               { id_jadwal: "b", hadir: false, nilai: null },
            ],
         ),
      ).toEqual({ nilai: 40, alasan: null });
   });
   test("belum diisi", () => {
      expect(nilaiAkhir([A, B], [{ id_jadwal: "a", hadir: true, nilai: 80 }])).toEqual({ nilai: null, alasan: "Nilai belum diisi: B" });
   });
   test("hadir tetapi nilai kosong = belum diisi", () => {
      expect(nilaiAkhir([A], [{ id_jadwal: "a", hadir: true, nilai: null }]).alasan).toBe("Nilai belum diisi: A");
   });
});

const tahap: TahapanBernilai[] = [{ id_jadwal: "a", nama: "A", persentase: 100, wajib: true }];
const P1 = "00000000-0000-0000-0000-000000000001";
const P2 = "00000000-0000-0000-0000-000000000002";
const P9 = "00000000-0000-0000-0000-000000000009";
const p = (id: string, kode: string, nilai: number, pilihan: string[]): PendaftarUsulan => ({
   id,
   kode,
   pilihan: pilihan.map((id_program_studi, i) => ({ pilihan_ke: i + 1, id_program_studi })),
   nilai: [{ id_jadwal: "a", hadir: true, nilai }],
});

describe("usulanKelulusan", () => {
   test("urut nilai lalu pilihan", () => {
      const hasil = usulanKelulusan(
         [p("p3", "003", 80, [P1, P2]), p("p1", "001", 90, [P1, P2]), p("p2", "002", 85, [P1, P2])],
         tahap,
         new Map([
            [P1, 1],
            [P2, 1],
         ]),
      );
      const by = new Map(hasil.map((u) => [u.id_pendaftar, u]));
      expect(by.get("p1")).toMatchObject({ id_program_studi: P1, peringkat: 1, alasan: null, nilai_akhir: 90 });
      expect(by.get("p2")).toMatchObject({ id_program_studi: P2, peringkat: 2 });
      expect(by.get("p3")).toMatchObject({ id_program_studi: null, peringkat: 3, alasan: "Kuota pilihan penuh." });
   });
   test("seri: kode diurutkan numerik (M7)", () => {
      const hasil = usulanKelulusan([p("x", "UJI10", 70, [P1]), p("y", "UJI9", 70, [P1])], tahap, new Map([[P1, 1]]));
      expect(hasil.find((u) => u.id_program_studi === P1)?.id_pendaftar).toBe("y");
   });
   test("seri di batas kuota", () => {
      const hasil = usulanKelulusan([p("x", "002", 70, [P1]), p("y", "001", 70, [P1])], tahap, new Map([[P1, 1]]));
      expect(hasil.find((u) => u.id_program_studi === P1)?.id_pendaftar).toBe("y");
      expect(hasil.filter((u) => u.id_program_studi === P1)).toHaveLength(1);
   });
   test("pilihan tanpa kuota dilewati", () => {
      const [u] = usulanKelulusan([p("x", "001", 70, [P9, P1])], tahap, new Map([[P1, 5]]));
      expect(u.id_program_studi).toBe(P1);
   });
   test("kuota 0", () => {
      const [u] = usulanKelulusan([p("x", "001", 99, [P1])], tahap, new Map([[P1, 0]]));
      expect(u.id_program_studi).toBeNull();
   });
   test("pendaftar beralasan ditolak tanpa peringkat", () => {
      const tidakHadir: PendaftarUsulan = { ...p("x", "001", 0, [P1]), nilai: [{ id_jadwal: "a", hadir: false, nilai: null }] };
      const [u] = usulanKelulusan([tidakHadir], tahap, new Map([[P1, 5]]));
      expect(u).toEqual({ id_pendaftar: "x", nilai_akhir: null, peringkat: null, id_program_studi: null, alasan: "Tidak hadir: A" });
   });
   test("tanpa tahapan", () => {
      const hasil = usulanKelulusan([p("x", "001", 70, [P1])], [], new Map([[P1, 5]]));
      expect(hasil).toEqual([
         {
            id_pendaftar: "x",
            nilai_akhir: null,
            peringkat: null,
            id_program_studi: null,
            alasan: "Tidak ada tahapan bernilai; putuskan manual.",
         },
      ]);
   });
});

test("prodiTanpaKuota", () => {
   expect(
      prodiTanpaKuota([
         { id_program_studi: P1, nama: "PAI", kuota: null },
         { id_program_studi: P2, nama: "PBA", kuota: 0 },
      ]),
   ).toEqual(["PAI"]);
});

test("keputusanKePilihan", () => {
   const pilihan = [
      { id: "x", id_program_studi: P1 },
      { id: "y", id_program_studi: P2 },
   ];
   expect(keputusanKePilihan(pilihan, P2)).toEqual([
      { id: "x", status_lulus: "DITOLAK" },
      { id: "y", status_lulus: "DITERIMA" },
   ]);
   expect(keputusanKePilihan(pilihan, null).every((k) => k.status_lulus === "DITOLAK")).toBe(true);
});

describe("kunciKelulusan", () => {
   const t = "2026-12-20";
   test("belum ditetapkan", () => expect(kunciKelulusan({ tanggal_pengumuman: t, ditetapkan_pada: null, hari: "2026-12-25" })).toBe(false));
   test("sebelum pengumuman", () =>
      expect(kunciKelulusan({ tanggal_pengumuman: t, ditetapkan_pada: "2026-12-10T00:00:00.000Z", hari: "2026-12-19" })).toBe(false));
   test("hari pengumuman", () =>
      expect(kunciKelulusan({ tanggal_pengumuman: t, ditetapkan_pada: "2026-12-10T00:00:00.000Z", hari: t })).toBe(true));
   test("tanpa tanggal", () =>
      expect(kunciKelulusan({ tanggal_pengumuman: null, ditetapkan_pada: "2026-12-10T00:00:00.000Z", hari: t })).toBe(false));
});

describe("statusPengumuman", () => {
   const t = "2026-12-20";
   const d = "2026-12-10T00:00:00.000Z";
   test("sebelum", () => expect(statusPengumuman({ tanggal_pengumuman: t, ditetapkan_pada: d, hari: "2026-12-19" })).toBe("BELUM"));
   test("hari H", () => expect(statusPengumuman({ tanggal_pengumuman: t, ditetapkan_pada: d, hari: t })).toBe("DIUMUMKAN"));
   test("sesudah tapi belum ditetapkan", () =>
      expect(statusPengumuman({ tanggal_pengumuman: t, ditetapkan_pada: null, hari: "2026-12-25" })).toBe("BELUM"));
});

test("POLA_CACHE_KELULUSAN", () => {
   expect(POLA_CACHE_KELULUSAN).toEqual(
      expect.arrayContaining(["GET:/pengaturan/jadwal-seleksi*", "GET:/pengaturan/periode-pendaftaran*", "GET:/pendaftar*"]),
   );
});

import { bolehUbahTanggalPengumuman, pesertaTanpaPenetapan } from "./aturan";

describe("bolehUbahTanggalPengumuman", () => {
   const dasar = { lama: "2026-12-20", ditetapkan: true, hari: "2026-12-20" };
   test("sudah diumumkan: tanggal tidak boleh diganti", () =>
      expect(bolehUbahTanggalPengumuman({ ...dasar, baru: "2026-12-30" })).toBe(false));
   test("sudah diumumkan: tanggal tidak boleh dikosongkan", () => expect(bolehUbahTanggalPengumuman({ ...dasar, baru: null })).toBe(false));
   test("tanggal sama tetap boleh", () => expect(bolehUbahTanggalPengumuman({ ...dasar, baru: "2026-12-20" })).toBe(true));
   test("sebelum hari pengumuman boleh", () =>
      expect(bolehUbahTanggalPengumuman({ ...dasar, hari: "2026-12-19", baru: "2026-12-30" })).toBe(true));
   test("belum ditetapkan boleh", () => expect(bolehUbahTanggalPengumuman({ ...dasar, ditetapkan: false, baru: "2026-12-30" })).toBe(true));
});

test("pesertaTanpaPenetapan: peserta layak tanpa status tersimpan setelah ditetapkan", () => {
   const peserta = [
      { id: "a", pilihan: [{ status_lulus: "DITERIMA" as const }] },
      { id: "b", pilihan: [{ status_lulus: null }] },
      { id: "c", pilihan: [] },
   ];
   expect(pesertaTanpaPenetapan(peserta, true)).toEqual(["b", "c"]);
   expect(pesertaTanpaPenetapan(peserta, false)).toEqual([]);
});

describe("keputusanProdiTidakDibuka (M1)", () => {
   test("prodi di luar daftar dibuka ditolak; null dan prodi dibuka lolos", () => {
      expect(
         keputusanProdiTidakDibuka(
            [
               { id_pendaftar: "a", id_program_studi: P1 },
               { id_pendaftar: "b", id_program_studi: P9 },
               { id_pendaftar: "c", id_program_studi: null },
            ],
            [P1, P2],
         ),
      ).toEqual(["b"]);
   });
});

describe("pendaftarNilaiBerubah (M2)", () => {
   const t = "2026-12-10T10:00:00.000Z";
   test("hitung pendaftar dengan nilai dibuat/diubah sesudah penetapan", () => {
      expect(
         pendaftarNilaiBerubah(
            [
               { id: "a", nilai: [{ create_at: "2026-12-09T00:00:00.000Z", update_at: "2026-12-11T00:00:00.000Z" }] },
               { id: "b", nilai: [{ create_at: "2026-12-12T00:00:00.000Z", update_at: null }] },
               { id: "c", nilai: [{ create_at: "2026-12-09T00:00:00.000Z", update_at: null }] },
               { id: "d", nilai: [] },
            ],
            t,
         ),
      ).toBe(2);
   });
   test("belum ditetapkan → 0", () => {
      expect(pendaftarNilaiBerubah([{ id: "a", nilai: [{ create_at: new Date(), update_at: null }] }], null)).toBe(0);
   });
});

describe("bobot (M5)", () => {
   test("totalBobot dibulatkan dua desimal", () => {
      expect(totalBobot([33.33, 33.33, 33.34])).toBe(100);
      expect(totalBobot([0.1, 0.2])).toBe(0.3);
   });
   test("persentaseLebihDuaDesimal", () => {
      expect(persentaseLebihDuaDesimal(33.33)).toBe(false);
      expect(persentaseLebihDuaDesimal(0.29)).toBe(false);
      expect(persentaseLebihDuaDesimal(50)).toBe(false);
      expect(persentaseLebihDuaDesimal(33.333)).toBe(true);
   });
});
