import { describe, expect, test } from "bun:test";
import { toProdiPublik } from "./service";

describe("public/prodi", () => {
   test("memetakan hanya data publik program studi", () => {
      const data = toProdiPublik({
         id: "00000000-0000-4000-8000-000000000101",
         kode: "MIH",
         nama: "Manajemen Industri Halal",
         nama_singkat: "MIH",
         gelar: null,
         gelar_singkat: "S.Tr.M.",
         status: "AKTIF",
         status_spmb: "AKTIF",
         tingkat_pend: { jenjang: "D4" },
         fakultas: { id: "00000000-0000-4000-8000-0000000000f3", nama: "Fakultas Ekonomi dan Bisnis Islam", nama_singkat: "FEBI" },
         akreditasi_program_studi: { akreditasi: { nama: "Baik" } },
         informasi_program_studi: { deskripsi: "Deskripsi", visi: null, misi: null, prospek_karier: "Auditor halal" },
         kontak_program_studi: { email: "mih@example.ac.id", telepon: null },
      } as Parameters<typeof toProdiPublik>[0]);

      expect(data).toMatchObject({
         id: "00000000-0000-4000-8000-000000000101",
         jenjang: "D4",
         akreditasi: "Baik",
         prospek_karier: "Auditor halal",
         kontak: { email: "mih@example.ac.id", telepon: null },
      });
   });
});
