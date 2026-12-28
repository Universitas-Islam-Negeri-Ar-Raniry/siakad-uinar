import { Prisma } from "../../../../../generated/prisma/client";

/** Item kelengkapan data pendaftaran, urut seperti checklist portal. Biodata tidak dihitung karena selalu lengkap. */
export const ITEM_KELENGKAPAN = ["bayar", "foto", "berkas", "ayah", "ibu", "pendidikan", "pilihan"] as const;
export type ItemKelengkapan = (typeof ITEM_KELENGKAPAN)[number];

export const LABEL_ITEM: Record<ItemKelengkapan, string> = {
   bayar: "Pembayaran formulir",
   foto: "Pas foto",
   berkas: "Berkas administrasi wajib",
   ayah: "Data ayah",
   ibu: "Data ibu",
   pendidikan: "Pendidikan terakhir",
   pilihan: "Pilihan program studi",
};

export const STATUS_KELENGKAPAN = ["BELUM_LENGKAP", "SIAP_FINALISASI", "SUDAH_FINALISASI"] as const;
export type StatusKelengkapan = (typeof STATUS_KELENGKAPAN)[number];

export const LABEL_STATUS_KELENGKAPAN: Record<StatusKelengkapan, string> = {
   BELUM_LENGKAP: "Belum lengkap",
   SIAP_FINALISASI: "Siap finalisasi",
   SUDAH_FINALISASI: "Sudah finalisasi",
};

type IyaTidak = "IYA" | "TIDAK";

export type FilterKelengkapan = {
   id_periode_pendaftaran?: string;
   id_jenis_program?: string;
   status?: StatusKelengkapan;
   kurang?: ItemKelengkapan;
   sudah_dihubungi?: IyaTidak;
   search?: string;
};

export type QueryKelengkapan = { [K in keyof FilterKelengkapan]?: string };

/** Satu baris hasil `kelengkapanSql`. */
export type BarisKelengkapanSql = {
   id: string;
   status: StatusKelengkapan;
   bayar_ok: boolean;
   foto_ok: boolean;
   berkas_ok: boolean;
   ayah_ok: boolean;
   ibu_ok: boolean;
   pendidikan_ok: boolean;
   pilihan_ok: boolean;
   berkas_wajib: number;
   berkas_terisi: number;
   jumlah_pilihan: number;
   /** `null` = jalur nasional (periode khusus klaim), pilihan tidak diperiksa. */
   pilihan_wajib: number | null;
};

export type RingkasanKelengkapan = {
   pendaftar: number;
   belum_lengkap: number;
   siap_finalisasi: number;
   sudah_finalisasi: number;
   /** Pendaftar belum lengkap yang belum dihubungi. */
   belum_dihubungi: number;
   /** Pendaftar belum finalisasi yang kurang di tiap item. */
   kurang: Record<ItemKelengkapan, number>;
};

/** TTL cache daftar dan ringkasan (detik). Perubahan data dari portal tidak menghapus cache ini. */
export const TTL_KELENGKAPAN = 60;

/** Dihapus setelah tanda dihubungi berubah (modul ini dan One Day Service). */
export const POLA_CACHE_KELENGKAPAN = "GET:/seleksi/kelengkapan-syarat*";

const termasuk = <T extends string>(daftar: readonly T[], s: string | undefined): s is T => s !== undefined && (daftar as readonly string[]).includes(s);

/** Query string mengirim "" saat filter belum dipilih; nilai di luar enum dibuang. */
export const filterDariQuery = (q: QueryKelengkapan): FilterKelengkapan => {
   const search = q.search?.trim();
   return {
      ...(q.id_periode_pendaftaran ? { id_periode_pendaftaran: q.id_periode_pendaftaran } : {}),
      ...(q.id_jenis_program ? { id_jenis_program: q.id_jenis_program } : {}),
      ...(termasuk(STATUS_KELENGKAPAN, q.status) ? { status: q.status } : {}),
      ...(termasuk(ITEM_KELENGKAPAN, q.kurang) ? { kurang: q.kurang } : {}),
      ...(termasuk(["IYA", "TIDAK"] as const, q.sudah_dihubungi) ? { sudah_dihubungi: q.sudah_dihubungi } : {}),
      ...(search ? { search } : {}),
   };
};

/** Kondisi SQL (alias `p` = pendaftar) untuk pendaftar aktif yang lolos filter. Status dan item kurang disaring pemanggil. */
export const lingkupKelengkapan = (f: FilterKelengkapan): Prisma.Sql[] => {
   const cari = f.search ? `%${f.search.replace(/[\\%_]/g, "\\$&")}%` : null;
   return [
      Prisma.sql`p.aktif = 'IYA'`,
      ...(f.id_periode_pendaftaran ? [Prisma.sql`p.id_periode_pendaftaran = ${f.id_periode_pendaftaran}::uuid`] : []),
      ...(f.id_jenis_program
         ? [Prisma.sql`p.id_jenis_program_periode_pendaftaran IN (SELECT id FROM jenis_program_periode_pendaftaran WHERE id_jenis_program = ${f.id_jenis_program}::uuid)`]
         : []),
      ...(f.sudah_dihubungi ? [Prisma.sql`p.sudah_dihubungi = ${f.sudah_dihubungi}::iya_tidak`] : []),
      ...(cari ? [Prisma.sql`(p.nama_mahasiswa ILIKE ${cari} OR p.kode_pendaftar ILIKE ${cari} OR p.nik ILIKE ${cari})`] : []),
   ];
};

const KOLOM_ITEM: Record<ItemKelengkapan, string> = {
   bayar: "k.bayar_ok",
   foto: "k.foto_ok",
   berkas: "k.berkas_ok",
   ayah: "k.ayah_ok",
   ibu: "k.ibu_ok",
   pendidikan: "k.pendidikan_ok",
   pilihan: "k.pilihan_ok",
};

/** Kolom boolean item pada alias `k`; nama kolom hanya dari peta tetap, tidak pernah dari input. */
export const kolomKurang = (item: ItemKelengkapan): Prisma.Sql => Prisma.raw(KOLOM_ITEM[item]);

export const daftarKurang = (b: BarisKelengkapanSql): ItemKelengkapan[] => ITEM_KELENGKAPAN.filter((item) => !b[`${item}_ok`]);

export const ringkasDariBaris = (r: Record<string, number | null>): RingkasanKelengkapan => {
   const n = (k: string) => Number(r[k] ?? 0);
   return {
      pendaftar: n("pendaftar"),
      belum_lengkap: n("belum_lengkap"),
      siap_finalisasi: n("siap_finalisasi"),
      sudah_finalisasi: n("sudah_finalisasi"),
      belum_dihubungi: n("belum_dihubungi"),
      kurang: Object.fromEntries(ITEM_KELENGKAPAN.map((item) => [item, n(`kurang_${item}`)])) as Record<ItemKelengkapan, number>,
   };
};
