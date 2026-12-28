import type { PeriodePendaftaranPublik, ProdiPublik } from "@/lib/types";

export function makeProdi(over: Partial<ProdiPublik> = {}): ProdiPublik {
   return {
      id: "00000000-0000-4000-8000-000000000001",
      kode: "P1",
      nama: "Prodi",
      nama_singkat: "PR",
      jenjang: "S1",
      fakultas: { id: "00000000-0000-4000-8000-0000000000f1", nama: "Fakultas", nama_singkat: "F" },
      gelar: null,
      gelar_singkat: null,
      akreditasi: null,
      deskripsi: null,
      visi: null,
      misi: null,
      prospek_karier: null,
      kontak: null,
      ...over,
   };
}

export function makePeriode(over: Partial<PeriodePendaftaranPublik> = {}): PeriodePendaftaranPublik {
   return {
      id: "p1",
      id_periode: "20271",
      jalur: { id: 1, nama: "Jalur", keterangan: null },
      gelombang: "Gelombang 1",
      sistem_kuliah: "Reguler",
      jenjang: "S1",
      status: "aktif",
      tanggal_mulai: "2026-12-01",
      tanggal_berakhir: "2026-12-31",
      tanggal_akhir_finalisasi: "2026-12-31",
      tanggal_awal_daftar_ulang: "2027-01-10",
      tanggal_akhir_daftar_ulang: "2027-01-20",
      buka_kip_kuliah: false,
      buka_beasiswa: false,
      khusus_klaim: false,
      program: [],
      syarat: [],
      ...over,
   };
}
