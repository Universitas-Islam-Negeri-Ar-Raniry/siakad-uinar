import { expect, test } from "bun:test";
import { buatPdf } from "../../../lib/pdf";
import { LOGO_UIN } from "../../../lib/logo";
import { dokumenKhs, dokumenKrs, dokumenTranskrip, type DataKhs, type DataKrs, type DataTranskrip } from "./dokumen";

const umum = {
   identitas: { nama: "Contoh Mahasiswa", nim: "000000001", prodi: "Teknologi Informasi", jenjang: "S1", fakultas: "Fakultas Sains dan Teknologi" },
   tanggal_cetak: "31 Desember 2026",
};
const mk = { kode: "MK1", nama: "Basis Data", semester: "1", sks: 3, huruf: "A", indeks: "4.00", bobot: "12.00" };

const khs: DataKhs = { ...umum, periode: "2026/2027 Ganjil", semester: "1", matakuliah: [mk], total_sks: 3, total_bobot: "12.00", ips: "4.00", ipk: "4.00", ketua_prodi: { nama: "Contoh Ketua", nip: "111" } };
const krs: DataKrs = {
   ...umum,
   periode: "2026/2027 Ganjil",
   status: "Disetujui",
   kelas: [{ kode: "MK1", nama: "Basis Data", kelas: "A", sks: 3, jadwal: "Senin, 08:00-09:40", dosen: "Contoh Dosen" }],
   total_sks: 3,
   pembimbing: null,
};
const transkrip: DataTranskrip = { ...umum, matakuliah: Array.from({ length: 70 }, () => mk), total_sks: 210, sks_lulus: 210, total_bobot: "840.00", ipk: "4.00" };

test("KHS memuat nilai, indeks prestasi, dan ketua prodi", () => {
   const teks = JSON.stringify(dokumenKhs(khs).content);
   for (const isi of ["KARTU HASIL STUDI", "FAKULTAS SAINS DAN TEKNOLOGI", "Contoh Mahasiswa", "Basis Data", "12.00", "Contoh Ketua"]) expect(teks).toContain(isi);
});

test("KRS tanpa pembimbing memberi garis tanda tangan", () => {
   const teks = JSON.stringify(dokumenKrs(krs).content);
   for (const isi of ["KARTU RENCANA STUDI", "Disetujui", "Senin, 08:00-09:40", "Pembimbing Akademik", "....."]) expect(teks).toContain(isi);
});

test("transkrip selalu bertanda sementara", () => {
   const doc = dokumenTranskrip(transkrip);
   expect(doc.watermark).toMatchObject({ text: "SEMENTARA" });
   expect(JSON.stringify(doc.content)).toContain("bukan dokumen resmi");
});

test("ketiga dokumen berlogo dan menjadi PDF", async () => {
   for (const doc of [dokumenKhs(khs), dokumenKrs(krs), dokumenTranskrip(transkrip)]) {
      expect(JSON.stringify(doc.content)).toContain(LOGO_UIN);
      expect((await buatPdf(doc)).subarray(0, 5).toString()).toBe("%PDF-");
   }
});
