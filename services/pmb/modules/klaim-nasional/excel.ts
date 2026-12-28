import ExcelJS from "exceljs";
import { normalNamaIbu } from "./aturan";

export const KOLOM_PESERTA_NASIONAL = ["nomor_ujian", "nama", "tanggal_lahir", "nama_ibu_kandung", "kode_prodi", "nisn"] as const;

export type BarisPesertaNasional = {
   nomor_ujian: string;
   nama: string;
   tanggal_lahir: string;
   nama_ibu: string;
   nama_ibu_normal: string;
   id_program_studi: string;
   nisn: string | null;
};
export type GalatImpor = { baris: number; pesan: string };
export type HasilPesertaNasional = { ok: true; data: BarisPesertaNasional[] } | { ok: false; galat: GalatImpor[]; data: BarisPesertaNasional[] };

const TEKS = { numFmt: "@" } as const;

/** Templat impor peserta lulus nasional. Kolom nomor ujian, kode prodi, dan NISN bertipe teks agar nol di depan tidak hilang. */
export const templatPesertaNasional = async (): Promise<Buffer> => {
   const wb = new ExcelJS.Workbook();
   const ws = wb.addWorksheet("Peserta Nasional");
   ws.columns = [
      { header: "nomor_ujian", key: "nomor_ujian", width: 20, style: TEKS },
      { header: "nama", key: "nama", width: 36 },
      { header: "tanggal_lahir", key: "tanggal_lahir", width: 16, style: TEKS },
      { header: "nama_ibu_kandung", key: "nama_ibu_kandung", width: 36 },
      { header: "kode_prodi", key: "kode_prodi", width: 14, style: TEKS },
      { header: "nisn", key: "nisn", width: 14, style: TEKS },
   ];
   ws.getRow(1).font = { bold: true };
   ws.views = [{ state: "frozen", ySplit: 1 }];
   return Buffer.from(await wb.xlsx.writeBuffer());
};

const dua = (n: number) => String(n).padStart(2, "0");

/** Tanggal valid `YYYY-MM-DD` (kalender nyata) atau null. */
const susunTanggal = (y: number, m: number, d: number): string | null => {
   const t = new Date(Date.UTC(y, m - 1, d));
   if (t.getUTCFullYear() !== y || t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) return null;
   return `${String(y).padStart(4, "0")}-${dua(m)}-${dua(d)}`;
};

const bacaTanggal = (cell: ExcelJS.Cell): string | null => {
   const v = cell.value;
   if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : susunTanggal(v.getUTCFullYear(), v.getUTCMonth() + 1, v.getUTCDate());
   const teks = cell.text.trim();
   const dmy = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(teks);
   if (dmy) return susunTanggal(Number(dmy[3]), Number(dmy[2]), Number(dmy[1]));
   const ymd = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(teks);
   if (ymd) return susunTanggal(Number(ymd[1]), Number(ymd[2]), Number(ymd[3]));
   return null;
};

/** Teks sel apa adanya; sel angka berformat `0000000` dilengkapi nol di depan sesuai formatnya. */
const bacaTeks = (cell: ExcelJS.Cell): string => {
   const v = cell.value;
   if (typeof v === "number") {
      const fmt = cell.numFmt ?? "";
      return /^0+$/.test(fmt) ? String(v).padStart(fmt.length, "0") : String(v);
   }
   return cell.text.trim();
};

/**
 * Baca lembar pertama dan validasi semua baris. Kolom dicari dari header baris 1. `data` berisi baris yang sah;
 * satu galat saja berarti tidak ada yang boleh disimpan.
 */
export const bacaPesertaNasional = async (
   buf: Buffer,
   ctx: { prodiPerKode: Map<string, string>; nomorAda: Set<string> },
): Promise<HasilPesertaNasional> => {
   const wb = new ExcelJS.Workbook();
   await wb.xlsx.load(buf as unknown as ArrayBuffer);
   const ws = wb.worksheets[0];
   const galat: GalatImpor[] = [];
   const data: BarisPesertaNasional[] = [];
   if (!ws) return { ok: true, data };

   const indeks = new Map<string, number>();
   ws.getRow(1).eachCell((cell, col) => indeks.set(cell.text.trim().toLowerCase(), col));
   const hilang = KOLOM_PESERTA_NASIONAL.filter((k) => k !== "nisn" && !indeks.has(k));
   if (hilang.length > 0) return { ok: false, galat: [{ baris: 1, pesan: `Kolom ${hilang.join(", ")} tidak ditemukan pada header.` }], data };

   const sel = (row: ExcelJS.Row, k: (typeof KOLOM_PESERTA_NASIONAL)[number]) => row.getCell(indeks.get(k) ?? 0);
   const terlihat = new Set<string>();

   ws.eachRow((row, nomor) => {
      if (nomor === 1) return;
      const nomor_ujian = bacaTeks(sel(row, "nomor_ujian"));
      const nama = bacaTeks(sel(row, "nama"));
      const nama_ibu = bacaTeks(sel(row, "nama_ibu_kandung"));
      const kode = bacaTeks(sel(row, "kode_prodi"));
      const nisn = indeks.has("nisn") ? bacaTeks(sel(row, "nisn")) : "";
      const tglCell = sel(row, "tanggal_lahir");
      const tglAda = tglCell.value !== null && tglCell.value !== undefined && tglCell.text.trim() !== "";
      if (!nomor_ujian && !nama && !nama_ibu && !kode && !nisn && !tglAda) return;

      const tolak = (pesan: string) => galat.push({ baris: nomor, pesan });
      if (!nomor_ujian) return tolak("Nomor ujian wajib diisi.");
      if (!nama) return tolak("Nama wajib diisi.");
      if (!tglAda) return tolak("Tanggal lahir wajib diisi.");
      const tanggal_lahir = bacaTanggal(tglCell);
      if (!tanggal_lahir) return tolak("Tanggal lahir tidak terbaca; gunakan DD/MM/YYYY atau YYYY-MM-DD.");
      const nama_ibu_normal = normalNamaIbu(nama_ibu);
      if (!nama_ibu_normal) return tolak("Nama ibu kandung wajib diisi.");
      if (!kode) return tolak("Kode prodi wajib diisi.");
      const id_program_studi = ctx.prodiPerKode.get(kode);
      if (id_program_studi === undefined) return tolak(`Kode prodi ${kode} tidak terdaftar pada jenis program ini.`);
      if (terlihat.has(nomor_ujian)) return tolak(`Nomor ujian ${nomor_ujian} muncul lebih dari sekali di berkas.`);
      terlihat.add(nomor_ujian);
      if (ctx.nomorAda.has(nomor_ujian)) return tolak(`Nomor ujian ${nomor_ujian} sudah terdaftar pada periode ini.`);
      if (nama.length > 100) return tolak("Nama maksimal 100 karakter.");
      if (nama_ibu.length > 100 || nama_ibu_normal.length > 100) return tolak("Nama ibu kandung maksimal 100 karakter.");
      if (nisn.length > 10) return tolak("NISN maksimal 10 karakter.");

      data.push({ nomor_ujian, nama, tanggal_lahir, nama_ibu, nama_ibu_normal, id_program_studi, nisn: nisn || null });
   });

   return galat.length > 0 ? { ok: false, galat, data } : { ok: true, data };
};
