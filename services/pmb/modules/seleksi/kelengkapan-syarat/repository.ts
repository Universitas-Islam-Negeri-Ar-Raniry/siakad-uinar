import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import type { BarisEksporKelengkapan } from "../../kelulusan/excel";
import { KODE_SYARAT_ADMINISTRASI } from "../../pendaftar/berkas";
import { potong } from "../nilai-seleksi/aturan";
import {
   daftarKurang,
   ITEM_KELENGKAPAN,
   kolomKurang,
   LABEL_ITEM,
   LABEL_STATUS_KELENGKAPAN,
   lingkupKelengkapan,
   ringkasDariBaris,
   type BarisKelengkapanSql,
   type FilterKelengkapan,
   type ItemKelengkapan,
   type RingkasanKelengkapan,
   type StatusKelengkapan,
} from "./aturan";

type Nama = { nama: string } | null;
type IyaTidak = "IYA" | "TIDAK";

export type KelengkapanRow = {
   id: string;
   kode_pendaftar: string;
   nama_mahasiswa: string;
   handphone: string | null;
   telepon: string | null;
   email: string;
   sudah_dihubungi: IyaTidak;
   finalisasi_data: IyaTidak;
   periode_pendaftaran: { periode: Nama; gelombang: Nama; jalur_pendaftaran: Nama };
   jenis_program: { nama: string } | null;
   status: StatusKelengkapan;
   item: {
      bayar: boolean;
      foto: boolean;
      ayah: boolean;
      ibu: boolean;
      pendidikan: boolean;
      berkas: { terisi: number; wajib: number };
      pilihan: { jumlah: number; wajib: number | null };
   };
   kurang: ItemKelengkapan[];
};

/**
 * Status tiap item kelengkapan per pendaftar yang lolos lingkup (alias `p` = pendaftar).
 * Aturan sama dengan `getKelengkapanRepository` portal; periode khusus klaim tidak memeriksa pilihan.
 * Raw SQL: status dan item kurang dihitung dari beberapa tabel dan tidak tersimpan sebagai kolom, sehingga Prisma tidak
 * bisa memfilter, menghitung, atau membagi halaman berdasarkan nilainya. Nilai dinamis dikirim sebagai parameter.
 */
export const kelengkapanSql = (lingkup: Prisma.Sql) => Prisma.sql`
   SELECT d.*,
      (d.berkas_terisi >= d.berkas_wajib) AS berkas_ok,
      (d.pilihan_wajib IS NULL OR d.jumlah_pilihan >= d.pilihan_wajib) AS pilihan_ok,
      CASE
         WHEN d.finalisasi_data = 'IYA' THEN 'SUDAH_FINALISASI'
         WHEN d.bayar_ok AND d.foto_ok AND d.ayah_ok AND d.ibu_ok AND d.pendidikan_ok
            AND d.berkas_terisi >= d.berkas_wajib
            AND (d.pilihan_wajib IS NULL OR d.jumlah_pilihan >= d.pilihan_wajib) THEN 'SIAP_FINALISASI'
         ELSE 'BELUM_LENGKAP'
      END AS status
   FROM (
      SELECT p.id, p.kode_pendaftar, p.sudah_dihubungi::text AS sudah_dihubungi, p.finalisasi_data::text AS finalisasi_data, pp.tanggal_mulai,
         (p.status_bayar_formulir = 'IYA') AS bayar_ok,
         (p.foto_link_view IS NOT NULL) AS foto_ok,
         EXISTS (SELECT 1 FROM ayah_pendaftar a WHERE a.id_pendaftar = p.id) AS ayah_ok,
         EXISTS (SELECT 1 FROM ibu_pendaftar i WHERE i.id_pendaftar = p.id) AS ibu_ok,
         EXISTS (SELECT 1 FROM pendidikan_pendaftar pd WHERE pd.id_pendaftar = p.id) AS pendidikan_ok,
         COALESCE(sw.jumlah, 0)::int AS berkas_wajib,
         COALESCE(bt.jumlah, 0)::int AS berkas_terisi,
         COALESCE(pl.jumlah, 0)::int AS jumlah_pilihan,
         CASE WHEN pp.khusus_klaim = 'IYA' THEN NULL ELSE jpp.jumlah_pilihan_wajib::int END AS pilihan_wajib
      FROM pendaftar p
      JOIN periode_pendaftaran pp ON pp.id = p.id_periode_pendaftaran
      JOIN jenis_program_periode_pendaftaran jpp ON jpp.id = p.id_jenis_program_periode_pendaftaran
      LEFT JOIN (
         SELECT sp.id_periode_pendaftaran, COUNT(*) AS jumlah
         FROM syarat_pendaftaran sp JOIN jenis_syarat_seleksi j ON j.id = sp.id_jenis_syarat_seleksi
         WHERE j.kode = ${KODE_SYARAT_ADMINISTRASI} AND sp.wajib = 'IYA'
         GROUP BY sp.id_periode_pendaftaran
      ) sw ON sw.id_periode_pendaftaran = p.id_periode_pendaftaran
      LEFT JOIN (
         SELECT b.id_pendaftar, sp.id_periode_pendaftaran, COUNT(DISTINCT b.id_syarat_pendaftaran) AS jumlah
         FROM berkas_pendaftar b
         JOIN syarat_pendaftaran sp ON sp.id = b.id_syarat_pendaftaran
         JOIN jenis_syarat_seleksi j ON j.id = sp.id_jenis_syarat_seleksi
         WHERE j.kode = ${KODE_SYARAT_ADMINISTRASI} AND sp.wajib = 'IYA'
         GROUP BY b.id_pendaftar, sp.id_periode_pendaftaran
      ) bt ON bt.id_pendaftar = p.id AND bt.id_periode_pendaftaran = p.id_periode_pendaftaran
      LEFT JOIN (SELECT id_pendaftar, COUNT(*) AS jumlah FROM pilihan_prodi_pendaftar GROUP BY id_pendaftar) pl ON pl.id_pendaftar = p.id
      WHERE ${lingkup}
   ) d`;

/** Baris kelengkapan (alias `k`) yang lolos semua filter, termasuk status dan item kurang. */
const tersaringSql = (f: FilterKelengkapan) => {
   const saring = [
      ...(f.status ? [Prisma.sql`k.status = ${f.status}`] : []),
      ...(f.kurang ? [Prisma.sql`NOT ${kolomKurang(f.kurang)}`] : []),
   ];
   const where = saring.length ? Prisma.sql`WHERE ${Prisma.join(saring, " AND ")}` : Prisma.empty;
   return Prisma.sql`SELECT k.* FROM (${kelengkapanSql(Prisma.join(lingkupKelengkapan(f), " AND "))}) k ${where}`;
};

/** Baris kelengkapan urut periode terbaru lalu kode pendaftar; `halaman` membatasi LIMIT/OFFSET. Raw SQL: lihat `kelengkapanSql`. */
const getUrutRepository = async (prisma: PrismaClient, f: FilterKelengkapan, halaman?: { take: number; skip: number }) => {
   const batas = halaman ? Prisma.sql`LIMIT ${halaman.take} OFFSET ${halaman.skip}` : Prisma.empty;
   return await prisma.$queryRaw<BarisKelengkapanSql[]>`
      SELECT t.* FROM (${tersaringSql(f)}) t
      ORDER BY t.tanggal_mulai DESC, t.kode_pendaftar ASC, t.id ASC
      ${batas}`;
};

const selectBaris = {
   id: true,
   kode_pendaftar: true,
   nama_mahasiswa: true,
   handphone: true,
   telepon: true,
   email: true,
   sudah_dihubungi: true,
   finalisasi_data: true,
   periode_pendaftaran: { select: { periode: { select: { nama: true } }, gelombang: { select: { nama: true } }, jalur_pendaftaran: { select: { nama: true } } } },
   jenis_program_periode_pendaftaran: { select: { jenis_program: { select: { nama: true } } } },
} satisfies Prisma.pendaftarSelect;

const UKURAN_POTONGAN = 1000;

/** Gabungkan identitas pendaftar dengan hasil SQL; urutan hasil SQL dipertahankan. */
const muatBaris = async (prisma: PrismaClient, urut: BarisKelengkapanSql[]): Promise<KelengkapanRow[]> => {
   const ids = urut.map((r) => r.id);
   const rows = (await Promise.all(potong(ids, UKURAN_POTONGAN).map((bagian) => prisma.pendaftar.findMany({ where: { id: { in: bagian } }, select: selectBaris })))).flat();
   const byId = new Map(rows.map((r) => [r.id, r]));
   return urut.flatMap((k) => {
      const r = byId.get(k.id);
      if (!r) return [];
      return [
         {
            id: r.id,
            kode_pendaftar: r.kode_pendaftar,
            nama_mahasiswa: r.nama_mahasiswa,
            handphone: r.handphone,
            telepon: r.telepon,
            email: r.email,
            sudah_dihubungi: r.sudah_dihubungi,
            finalisasi_data: r.finalisasi_data,
            periode_pendaftaran: r.periode_pendaftaran,
            jenis_program: r.jenis_program_periode_pendaftaran?.jenis_program ?? null,
            status: k.status,
            item: {
               bayar: k.bayar_ok,
               foto: k.foto_ok,
               ayah: k.ayah_ok,
               ibu: k.ibu_ok,
               pendidikan: k.pendidikan_ok,
               berkas: { terisi: k.berkas_terisi, wajib: k.berkas_wajib },
               pilihan: { jumlah: k.jumlah_pilihan, wajib: k.pilihan_wajib },
            },
            kurang: daftarKurang(k),
         },
      ];
   });
};

export const getAllRepository = async (
   prisma: PrismaClient,
   f: FilterKelengkapan & { take: number; skip: number },
): Promise<{ data: KelengkapanRow[]; total: number }> => {
   const [urut, [jumlah]] = await Promise.all([
      getUrutRepository(prisma, f, { take: f.take, skip: f.skip }),
      prisma.$queryRaw<{ total: number }[]>`SELECT COUNT(*)::int AS total FROM (${tersaringSql(f)}) t`,
   ]);
   return { data: await muatBaris(prisma, urut), total: jumlah?.total ?? 0 };
};

/** Jumlah pendaftar dalam `lingkup` (alias `p`) yang datanya lengkap tetapi belum finalisasi. Raw SQL: lihat `kelengkapanSql`. */
export const hitungSiapFinalisasiRepository = async (prisma: PrismaClient, lingkup: Prisma.Sql): Promise<number> => {
   const [baris] = await prisma.$queryRaw<{ total: number }[]>`
      SELECT COUNT(*)::int AS total FROM (${kelengkapanSql(lingkup)}) k WHERE k.status = 'SIAP_FINALISASI'`;
   return baris?.total ?? 0;
};

/** Ringkasan untuk cakupan periode dan jenis program saja. Item kurang hanya dihitung untuk pendaftar belum finalisasi. */
export const getRingkasanRepository = async (prisma: PrismaClient, f: FilterKelengkapan): Promise<RingkasanKelengkapan> => {
   const cakupan: FilterKelengkapan = { id_periode_pendaftaran: f.id_periode_pendaftaran, id_jenis_program: f.id_jenis_program };
   const kurang = ITEM_KELENGKAPAN.map(
      (item) => Prisma.sql`COUNT(*) FILTER (WHERE k.status <> 'SUDAH_FINALISASI' AND NOT ${kolomKurang(item)})::int AS ${Prisma.raw(`kurang_${item}`)}`,
   );
   const [baris] = await prisma.$queryRaw<Record<string, number | null>[]>`
      SELECT COUNT(*)::int AS pendaftar,
         COUNT(*) FILTER (WHERE k.status = 'BELUM_LENGKAP')::int AS belum_lengkap,
         COUNT(*) FILTER (WHERE k.status = 'SIAP_FINALISASI')::int AS siap_finalisasi,
         COUNT(*) FILTER (WHERE k.status = 'SUDAH_FINALISASI')::int AS sudah_finalisasi,
         COUNT(*) FILTER (WHERE k.status = 'BELUM_LENGKAP' AND k.sudah_dihubungi = 'TIDAK')::int AS belum_dihubungi,
         ${Prisma.join(kurang, ", ")}
      FROM (${tersaringSql(cakupan)}) k`;
   return ringkasDariBaris(baris ?? {});
};

const labelPeriode = (p: KelengkapanRow["periode_pendaftaran"]) => [p.periode?.nama, p.gelombang?.nama, p.jalur_pendaftaran?.nama].filter(Boolean).join(" · ");
const teksAda = (ok: boolean) => (ok ? "Lengkap" : "Belum");

/** Semua baris filter tanpa paging, dalam bentuk `eksporKelengkapanSyarat`. */
export const getBarisEksporRepository = async (prisma: PrismaClient, f: FilterKelengkapan): Promise<BarisEksporKelengkapan[]> => {
   const rows = await muatBaris(prisma, await getUrutRepository(prisma, f));
   return rows.map((r) => ({
      kode: r.kode_pendaftar,
      nama: r.nama_mahasiswa,
      periode: labelPeriode(r.periode_pendaftaran),
      jenis_program: r.jenis_program?.nama ?? "",
      handphone: r.handphone ?? r.telepon ?? "",
      email: r.email,
      bayar: teksAda(r.item.bayar),
      foto: teksAda(r.item.foto),
      berkas: `${r.item.berkas.terisi}/${r.item.berkas.wajib}`,
      ayah: teksAda(r.item.ayah),
      ibu: teksAda(r.item.ibu),
      pendidikan: teksAda(r.item.pendidikan),
      pilihan: r.item.pilihan.wajib === null ? "—" : `${r.item.pilihan.jumlah}/${r.item.pilihan.wajib}`,
      kurang: r.kurang.map((k) => LABEL_ITEM[k]).join(", "),
      status: LABEL_STATUS_KELENGKAPAN[r.status],
      dihubungi: r.sudah_dihubungi === "IYA" ? "Sudah" : "Belum",
   }));
};

/** Ubah penanda dihubungi; `false` bila pendaftar tidak ada atau tidak aktif. */
export const ubahDihubungiRepository = async (prisma: PrismaClient, id: string, sudah_dihubungi: IyaTidak): Promise<boolean> => {
   const { count } = await prisma.pendaftar.updateMany({ where: { id, aktif: "IYA" }, data: { sudah_dihubungi } });
   return count > 0;
};
