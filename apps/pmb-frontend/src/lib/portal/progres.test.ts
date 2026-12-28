import { expect, test } from "bun:test";
import type { PendaftaranRingkas } from "./types";
import { batasFinalisasi, susunProgres } from "./progres";

const pendaftaran: PendaftaranRingkas = {
   id: "pendaftar-1",
   kode_pendaftar: "PMB001",
   nama_mahasiswa: "Alya",
   tanggal_daftar: "2026-01-01",
   aktif: "IYA",
   finalisasi_data: "TIDAK",
   status_bayar_formulir: "TIDAK",
   jalur: "MANDIRI",
   jumlah_pilihan_wajib: 2,
   ada_tagihan_formulir: true,
   kelengkapan: {
      ayah: false,
      ibu: true,
      pendidikan: false,
      jumlah_pilihan: 1,
      berkas_wajib: 2,
      berkas_terisi: 1,
      foto: false,
      bayar_formulir: false,
   },
   periode_pendaftaran: {
      id: "periode-1",
      status: "AKTIF",
      tanggal_mulai: "2026-01-01",
      tanggal_berakhir: "2026-06-30",
      tanggal_akhir_finalisasi: "2026-07-10",
      gelombang: { nama: "Gelombang 1" },
      jalur_pendaftaran: { id: 1, nama: "Jalur Mandiri" },
      sistem_kuliah: { nama: "Reguler" },
      tingkat_pend: { jenjang: "S1" },
   },
   jenis_program_periode_pendaftaran: { jenis_program: { nama: "Sarjana" } },
};

test("progres mandiri memuat langkah wajib dan langkah pertama yang belum selesai", () => {
   const langkah = susunProgres(pendaftaran);

   expect(langkah.map((l) => l.value)).toEqual(["biodata", "pembayaran", "berkas", "keluarga", "pendidikan", "pilihan", "finalisasi"]);
   expect(langkah.find((l) => !l.selesai)?.value).toBe("biodata");
});

test("progres nasional tidak menampilkan pembayaran atau pilihan program studi", () => {
   const langkah = susunProgres({
      ...pendaftaran,
      jalur: "NASIONAL",
      ada_tagihan_formulir: false,
   });

   expect(langkah.map((l) => l.value)).toEqual(["biodata", "berkas", "keluarga", "pendidikan", "finalisasi"]);
});

test("batas pengisian memakai tanggal yang lebih akhir", () => {
   expect(batasFinalisasi(pendaftaran)).toBe("2026-07-10");
   expect(
      batasFinalisasi({
         ...pendaftaran,
         periode_pendaftaran: { ...pendaftaran.periode_pendaftaran, tanggal_akhir_finalisasi: "2026-06-01" },
      }),
   ).toBe("2026-06-30");
});
