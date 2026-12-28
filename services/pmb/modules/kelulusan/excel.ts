import ExcelJS from "exceljs";

export type BarisNilai = { kode_pendaftar: string; nama: string; ruang: string | null; hadir: boolean; nilai: number | null };
export type BarisMentah = { baris: number; kode: string; hadir: string; nilai: string };
export type HasilImpor = { ok: true; data: { id_pendaftar: string; hadir: boolean; nilai: number | null }[] } | { ok: false; galat: { baris: number; pesan: string }[] };

const KOLOM_NILAI = ["kode_pendaftar", "nama", "ruang", "hadir", "nilai"] as const;

/** Nama lembar Excel: tanpa karakter terlarang `[]:*?/\`, maksimal 31 karakter, `cadangan` bila kosong. */
export const namaSheet = (judul: string, cadangan: string): string => judul.replace(/[[\]:*?/\\]/g, "").trim().slice(0, 31).trim() || cadangan;

const keBuffer = async (wb: ExcelJS.Workbook) => Buffer.from(await wb.xlsx.writeBuffer());

const tebalkanHeader = (ws: ExcelJS.Worksheet) => {
   ws.getRow(1).font = { bold: true };
   ws.views = [{ state: "frozen", ySplit: 1 }];
};

/** Templat isian nilai satu jadwal. Kolom kode bertipe teks agar nol di depan tidak hilang. */
export const templatNilai = async (judul: string, baris: BarisNilai[]): Promise<Buffer> => {
   const wb = new ExcelJS.Workbook();
   const ws = wb.addWorksheet(namaSheet(judul, "Nilai"));
   ws.columns = [
      { header: "kode_pendaftar", key: "kode_pendaftar", width: 18, style: { numFmt: "@" } },
      { header: "nama", key: "nama", width: 36 },
      { header: "ruang", key: "ruang", width: 24 },
      { header: "hadir", key: "hadir", width: 10 },
      { header: "nilai", key: "nilai", width: 10 },
   ];
   for (const b of baris) {
      ws.addRow({ kode_pendaftar: b.kode_pendaftar, nama: b.nama, ruang: b.ruang ?? "", hadir: b.hadir ? "IYA" : "TIDAK", nilai: b.nilai ?? null });
   }
   tebalkanHeader(ws);
   return keBuffer(wb);
};

/** Baca lembar pertama; kolom dicari dari nama header di baris 1 sehingga urutan kolom boleh berubah. */
export const bacaImporNilai = async (buffer: Buffer): Promise<BarisMentah[]> => {
   const wb = new ExcelJS.Workbook();
   await wb.xlsx.load(buffer as unknown as ArrayBuffer);
   const ws = wb.worksheets[0];
   if (!ws) return [];

   const indeks = new Map<string, number>();
   ws.getRow(1).eachCell((cell, col) => indeks.set(cell.text.trim().toLowerCase(), col));
   const teks = (row: ExcelJS.Row, kolom: (typeof KOLOM_NILAI)[number]) => {
      const col = indeks.get(kolom);
      return col ? row.getCell(col).text.trim() : "";
   };

   const hasil: BarisMentah[] = [];
   ws.eachRow((row, nomor) => {
      if (nomor === 1) return;
      hasil.push({ baris: nomor, kode: teks(row, "kode_pendaftar"), hadir: teks(row, "hadir"), nilai: teks(row, "nilai") });
   });
   return hasil;
};

/** Validasi semua baris impor; satu galat saja membuat tidak ada yang disimpan. */
export const bacaBarisImpor = (mentah: BarisMentah[], kodePeserta: Map<string, string>): HasilImpor => {
   const galat: { baris: number; pesan: string }[] = [];
   const data: { id_pendaftar: string; hadir: boolean; nilai: number | null }[] = [];
   const terlihat = new Set<string>();

   for (const m of mentah) {
      const tolak = (pesan: string) => galat.push({ baris: m.baris, pesan });
      if (!m.kode) {
         // Baris kosong total dilewati; baris berisi nilai/hadir tanpa kode jangan hilang diam-diam.
         if (m.nilai !== "" || m.hadir !== "") tolak("Kode pendaftar kosong pada baris yang berisi nilai.");
         continue;
      }

      const id_pendaftar = kodePeserta.get(m.kode);
      if (!id_pendaftar) {
         tolak(`Kode ${m.kode} bukan peserta jadwal ini.`);
         continue;
      }
      if (terlihat.has(m.kode)) {
         tolak(`Kode ${m.kode} muncul lebih dari sekali.`);
         continue;
      }
      terlihat.add(m.kode);

      const hadirTeks = m.hadir.toUpperCase();
      if (hadirTeks !== "" && hadirTeks !== "IYA" && hadirTeks !== "TIDAK") {
         tolak(`Kolom hadir harus IYA atau TIDAK (kode ${m.kode}).`);
         continue;
      }
      const hadir = hadirTeks !== "TIDAK";

      // Sel nilai kosong pada peserta hadir dilewati agar nilai yang sudah tersimpan tidak terhapus.
      if (hadir && m.nilai === "") continue;

      let nilai: number | null = null;
      if (hadir) {
         const angka = Number(m.nilai.replace(",", "."));
         if (!Number.isFinite(angka) || angka < 0 || angka > 100) {
            tolak(`Nilai "${m.nilai}" tidak sah untuk kode ${m.kode}; isi angka 0–100.`);
            continue;
         }
         nilai = Math.round(angka * 100) / 100;
      }
      data.push({ id_pendaftar, hadir, nilai });
   }

   return galat.length > 0 ? { ok: false, galat } : { ok: true, data };
};

/** Ekspor hasil kelulusan tersimpan, satu baris per pendaftar. */
export const eksporKelulusan = async (
   judul: string,
   baris: { prodi: string; peringkat: number | null; kode: string; nama: string; nilai_akhir: number | null; keputusan: string; cadangan: boolean }[],
): Promise<Buffer> => {
   const wb = new ExcelJS.Workbook();
   const ws = wb.addWorksheet(namaSheet(judul, "Kelulusan"));
   ws.columns = [
      { header: "Prodi", key: "prodi", width: 32 },
      { header: "Peringkat", key: "peringkat", width: 10 },
      { header: "Kode Pendaftar", key: "kode", width: 18, style: { numFmt: "@" } },
      { header: "Nama", key: "nama", width: 36 },
      { header: "Nilai Akhir", key: "nilai_akhir", width: 12 },
      { header: "Keputusan", key: "keputusan", width: 16 },
      { header: "Cadangan", key: "cadangan", width: 10 },
   ];
   for (const b of baris) ws.addRow({ ...b, cadangan: b.cadangan ? "IYA" : "" });
   tebalkanHeader(ws);
   return keBuffer(wb);
};

/** Ekspor data daftar ulang pendaftar diterima (untuk pemindahan ke akademik). */
export const eksporDaftarUlang = async (
   judul: string,
   baris: { kode: string; nama: string; nik: string; prodi: string; jenis_program: string; status: string; nim: string; tanggal_lunas: string }[],
): Promise<Buffer> => {
   const wb = new ExcelJS.Workbook();
   const ws = wb.addWorksheet(namaSheet(judul, "Daftar Ulang"));
   ws.columns = [
      { header: "Kode Pendaftar", key: "kode", width: 18, style: { numFmt: "@" } },
      { header: "Nama", key: "nama", width: 36 },
      { header: "NIK", key: "nik", width: 20, style: { numFmt: "@" } },
      { header: "Program Studi", key: "prodi", width: 32 },
      { header: "Jenis Program", key: "jenis_program", width: 16 },
      { header: "Status", key: "status", width: 22 },
      { header: "NIM", key: "nim", width: 16, style: { numFmt: "@" } },
      { header: "Tanggal Lunas", key: "tanggal_lunas", width: 14 },
   ];
   for (const b of baris) ws.addRow(b);
   tebalkanHeader(ws);
   return keBuffer(wb);
};

export type BarisEksporNilai = {
   kode: string;
   nama: string;
   periode: string;
   jenis_program: string;
   pilihan: string;
   nilai: Record<string, string | number>;
   nilai_akhir: number | null;
   status: string;
   alasan: string;
};

/** Ekspor rekap nilai seleksi; satu kolom per nama tahapan (key berindeks agar nama apa pun aman). */
export const eksporNilaiSeleksi = async (judul: string, tahapan: string[], baris: BarisEksporNilai[]): Promise<Buffer> => {
   const wb = new ExcelJS.Workbook();
   const ws = wb.addWorksheet(namaSheet(judul, "Nilai Seleksi"));
   ws.columns = [
      { header: "Kode Pendaftar", key: "kode", width: 18, style: { numFmt: "@" } },
      { header: "Nama", key: "nama", width: 36 },
      { header: "Periode", key: "periode", width: 36 },
      { header: "Jenis Program", key: "jenis_program", width: 16 },
      { header: "Pilihan Prodi", key: "pilihan", width: 48 },
      ...tahapan.map((nama, i) => ({ header: nama, key: `t${i}`, width: 14 })),
      { header: "Nilai Akhir", key: "nilai_akhir", width: 12 },
      { header: "Status", key: "status", width: 24 },
      { header: "Keterangan", key: "alasan", width: 32 },
   ];
   for (const { nilai, ...b } of baris) {
      ws.addRow({ ...b, ...Object.fromEntries(tahapan.map((nama, i) => [`t${i}`, nilai[nama] ?? ""])) });
   }
   tebalkanHeader(ws);
   return keBuffer(wb);
};

export type BarisEksporSyarat = {
   kode: string;
   nama: string;
   periode: string;
   jenis_program: string;
   syarat: number;
   wajib: number;
   valid: number;
   menunggu: number;
   tidak_valid: number;
   belum_diunggah: number;
   foto: string;
   status: string;
};

/** Ekspor rekap syarat administrasi per pendaftar. */
export const eksporSyaratSeleksi = async (judul: string, baris: BarisEksporSyarat[]): Promise<Buffer> => {
   const wb = new ExcelJS.Workbook();
   const ws = wb.addWorksheet(namaSheet(judul, "Syarat Seleksi"));
   ws.columns = [
      { header: "Kode Pendaftar", key: "kode", width: 18, style: { numFmt: "@" } },
      { header: "Nama", key: "nama", width: 36 },
      { header: "Periode", key: "periode", width: 36 },
      { header: "Jenis Program", key: "jenis_program", width: 16 },
      { header: "Jumlah Syarat", key: "syarat", width: 14 },
      { header: "Syarat Wajib", key: "wajib", width: 13 },
      { header: "Valid", key: "valid", width: 8 },
      { header: "Menunggu Verifikasi", key: "menunggu", width: 20 },
      { header: "Tidak Valid", key: "tidak_valid", width: 12 },
      { header: "Wajib Belum Diunggah", key: "belum_diunggah", width: 21 },
      { header: "Pas Foto", key: "foto", width: 20 },
      { header: "Status", key: "status", width: 20 },
   ];
   ws.addRows(baris);
   tebalkanHeader(ws);
   return keBuffer(wb);
};

export type BarisEksporKelengkapan = {
   kode: string;
   nama: string;
   periode: string;
   jenis_program: string;
   handphone: string;
   email: string;
   bayar: string;
   foto: string;
   berkas: string;
   ayah: string;
   ibu: string;
   pendidikan: string;
   pilihan: string;
   kurang: string;
   status: string;
   dihubungi: string;
};

export type BarisEksporPeminat = Record<
   "kode" | "nama" | "sumber" | "tanggal" | "periode" | "prodi" | "handphone" | "email" | "akun" | "bayar" | "dihubungi",
   string
>;

/** Daftar calon peminat One Day Service. Kode dan nomor handphone bertipe teks agar nol di depan tidak hilang. */
export const eksporPeminat = async (judul: string, baris: BarisEksporPeminat[]): Promise<Buffer> => {
   const wb = new ExcelJS.Workbook();
   const ws = wb.addWorksheet(namaSheet(judul, "Calon Peminat"));
   ws.columns = [
      { header: "Kode Pendaftar", key: "kode", width: 18, style: { numFmt: "@" } },
      { header: "Nama", key: "nama", width: 36 },
      { header: "Sumber", key: "sumber", width: 14 },
      { header: "Tanggal Masuk", key: "tanggal", width: 15 },
      { header: "Periode", key: "periode", width: 36 },
      { header: "Prodi Diminati", key: "prodi", width: 60 },
      { header: "Handphone", key: "handphone", width: 16, style: { numFmt: "@" } },
      { header: "Email", key: "email", width: 28 },
      { header: "Akun", key: "akun", width: 12 },
      { header: "Bayar Formulir", key: "bayar", width: 15 },
      { header: "Dihubungi", key: "dihubungi", width: 12 },
   ];
   ws.addRows(baris);
   tebalkanHeader(ws);
   return keBuffer(wb);
};

/** Ekspor rekap kelengkapan data pendaftaran per pendaftar. */
export const eksporKelengkapanSyarat = async (judul: string, baris: BarisEksporKelengkapan[]): Promise<Buffer> => {
   const wb = new ExcelJS.Workbook();
   const ws = wb.addWorksheet(namaSheet(judul, "Kelengkapan Syarat"));
   ws.columns = [
      { header: "Kode Pendaftar", key: "kode", width: 18, style: { numFmt: "@" } },
      { header: "Nama", key: "nama", width: 36 },
      { header: "Periode", key: "periode", width: 36 },
      { header: "Jenis Program", key: "jenis_program", width: 16 },
      { header: "Handphone", key: "handphone", width: 16, style: { numFmt: "@" } },
      { header: "Email", key: "email", width: 28 },
      { header: "Bayar Formulir", key: "bayar", width: 15 },
      { header: "Pas Foto", key: "foto", width: 10 },
      { header: "Berkas Wajib", key: "berkas", width: 13 },
      { header: "Data Ayah", key: "ayah", width: 10 },
      { header: "Data Ibu", key: "ibu", width: 10 },
      { header: "Pendidikan", key: "pendidikan", width: 11 },
      { header: "Pilihan Prodi", key: "pilihan", width: 13 },
      { header: "Item Kurang", key: "kurang", width: 40 },
      { header: "Status", key: "status", width: 16 },
      { header: "Sudah Dihubungi", key: "dihubungi", width: 16 },
   ];
   ws.addRows(baris);
   tebalkanHeader(ws);
   return keBuffer(wb);
};
