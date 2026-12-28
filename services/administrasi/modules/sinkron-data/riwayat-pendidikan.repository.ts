import type { Prisma, PrismaClient } from "../../../../generated/prisma/client";
import type { BarisBiodata } from "./biodata";
import { simpanBiodata } from "./biodata.repository";
import type { BarisRiwayat, Referensi } from "./riwayat-pendidikan";

/**
 * Raw SQL di berkas ini: tiap baris punya nilai sendiri, sedangkan updateMany memberi nilai yang sama ke semua baris
 * dan upsert bekerja per baris (500 query per halaman dalam satu transaksi). Advisory lock juga tidak didukung Prisma.
 * Data dikirim sebagai satu parameter JSON, tanpa menyusun SQL dari teks.
 */
type Tx = Prisma.TransactionClient;

const ID_SISTEM_KULIAH_REGULER = "3000f3fc-06a9-43a2-837e-b7acbb0595c7";

export const getReferensiRepository = async (prisma: PrismaClient): Promise<Referensi> => {
   const [prodi, periode] = await Promise.all([
      prisma.program_studi.findMany({ where: { id_prodi_feeder: { not: null } }, select: { id: true, id_prodi_feeder: true } }),
      prisma.periode.findMany({ select: { id_periode: true } }),
   ]);

   return {
      prodi: new Map(prodi.flatMap((item) => (item.id_prodi_feeder ? [[item.id_prodi_feeder, item.id] as const] : []))),
      periode: new Set(periode.map((item) => Number(item.id_periode))),
   };
};

/** ID Feeder yang belum dimiliki mahasiswa mana pun di SIAKAD. */
export const getIdMahasiswaBaruRepository = async (prisma: PrismaClient | Tx, idFeeder: string[]): Promise<string[]> => {
   const unik = [...new Set(idFeeder)];
   const ada = await prisma.mahasiswa.findMany({ where: { id_mahasiswa: { in: unik } }, select: { id_mahasiswa: true } });
   const dikenal = new Set(ada.map((item) => item.id_mahasiswa));

   return unik.filter((id) => !dikenal.has(id));
};

/** Kunci yang sama dipakai generate mahasiswa PMB. Diurutkan supaya dua halaman paralel tidak saling mengunci. */
const kunciNik = (tx: Tx, nik: string[]) => tx.$executeRaw`
   SELECT pg_advisory_xact_lock(hashtext('mahasiswa:nik:' || u.nik))
   FROM (SELECT DISTINCT nik FROM jsonb_array_elements_text(${JSON.stringify(nik)}::jsonb) AS n(nik) ORDER BY nik) u`;

/** Mahasiswa hasil generate PMB belum punya ID Feeder; dikenali dari NIM yang belum terhubung. */
const tautkanMahasiswaLewatNim = (tx: Tx, baris: { id_feeder: string; nim: string }[]) => tx.$executeRaw`
   UPDATE mahasiswa m SET id_mahasiswa = u.id_feeder
   FROM (
      SELECT DISTINCT ON (b.id_feeder) b.id_feeder, r.id_mahasiswa
      FROM jsonb_to_recordset(${JSON.stringify(baris)}::jsonb) AS b(id_feeder uuid, nim varchar)
      JOIN riwayat_pendidikan r ON r.nim = b.nim AND r.id_registrasi_mahasiswa IS NULL
      JOIN mahasiswa x ON x.id = r.id_mahasiswa AND x.id_mahasiswa IS NULL
      ORDER BY b.id_feeder, r.id_mahasiswa
   ) u
   WHERE m.id = u.id_mahasiswa`;

/**
 * Tanggal lahir ikut dicocokkan, karena ada NIK yang dipakai beberapa orang berbeda. Bila masih ada beberapa
 * mahasiswa, dipilih id terbesar seperti pada generate mahasiswa PMB.
 */
const tautkanMahasiswaLewatNik = (
   tx: Tx,
   baris: { id_feeder: string; nik: string | null; tanggal_lahir: string | null }[],
) => tx.$executeRaw`
   UPDATE mahasiswa m SET id_mahasiswa = u.id_feeder
   FROM (
      SELECT DISTINCT ON (b.nik) b.id_feeder, x.id
      FROM jsonb_to_recordset(${JSON.stringify(baris)}::jsonb) AS b(id_feeder uuid, nik varchar, tanggal_lahir date)
      JOIN mahasiswa x ON x.nik = b.nik AND x.tanggal_lahir = b.tanggal_lahir AND x.id_mahasiswa IS NULL
      ORDER BY b.nik, x.id DESC
   ) u
   WHERE m.id = u.id`;

/** Mahasiswa yang belum ada ditautkan dulu ke data PMB; sisanya dibuat. */
const siapkanMahasiswa = async (tx: Tx, baris: BarisRiwayat[], biodataBaru: BarisBiodata, username: string | null) => {
   await kunciNik(
      tx,
      biodataBaru.mahasiswa.flatMap((item) => item.nik ?? []),
   );

   const saringBaru = async () =>
      new Set(
         await getIdMahasiswaBaruRepository(
            tx,
            baris.map((item) => item.id_feeder),
         ),
      );

   let baru = await saringBaru();
   if (baru.size === 0) return;

   await tautkanMahasiswaLewatNim(
      tx,
      baris.filter((item) => baru.has(item.id_feeder)).map(({ id_feeder, nim }) => ({ id_feeder, nim })),
   );

   baru = await saringBaru();
   await tautkanMahasiswaLewatNik(
      tx,
      biodataBaru.mahasiswa
         .filter((item) => baru.has(item.id_feeder))
         .map(({ id_feeder, nik, tanggal_lahir }) => ({ id_feeder, nik, tanggal_lahir })),
   );

   baru = await saringBaru();
   const nama = new Map(baris.map((item) => [item.id_feeder, item.nama_mahasiswa]));
   const create_at = new Date();

   // Seperti mahasiswa lain dari Feeder, id disamakan dengan ID Feeder.
   await tx.mahasiswa.createMany({
      data: [...baru].toSorted().map((id) => ({ id, id_mahasiswa: id, nama_mahasiswa: nama.get(id), create_at, user_modified: username })),
      skipDuplicates: true,
   });
};

const tautkanRiwayatLewatNim = (tx: Tx, baris: BarisRiwayat[]) => tx.$executeRaw`
   UPDATE riwayat_pendidikan r SET id_registrasi_mahasiswa = u.id_registrasi
   FROM jsonb_to_recordset(${JSON.stringify(baris)}::jsonb) AS u(id_registrasi uuid, nim varchar)
   WHERE r.nim = u.nim AND r.id_registrasi_mahasiswa IS NULL
      AND NOT EXISTS (SELECT 1 FROM riwayat_pendidikan x WHERE x.id_registrasi_mahasiswa = u.id_registrasi)`;

/** Kode referensi yang belum dikenal SIAKAD diperlakukan sebagai kosong. Jenis keluar milik sinkron Lulus/DO. */
const perbaruiRiwayat = (tx: Tx, baris: BarisRiwayat[], username: string | null) => tx.$executeRaw`
   UPDATE riwayat_pendidikan r SET
      id_mahasiswa = coalesce(r.id_mahasiswa, (SELECT m.id FROM mahasiswa m WHERE m.id_mahasiswa = u.id_feeder)),
      nim = u.nim,
      id_prodi = u.id_prodi,
      id_periode_masuk = u.id_periode_masuk,
      angkatan = coalesce(r.angkatan, u.angkatan),
      tanggal_daftar = coalesce(u.tanggal_daftar, r.tanggal_daftar),
      id_perguruan_tinggi = u.id_perguruan_tinggi,
      id_jenis_pendaftaran = coalesce((SELECT f.id FROM jenis_pendaftaran f WHERE f.id = u.id_jenis_pendaftaran), r.id_jenis_pendaftaran),
      id_jalur_masuk = coalesce((SELECT f.id FROM jalur_masuk f WHERE f.id = u.id_jalur_masuk), r.id_jalur_masuk),
      id_pembiayaan = coalesce((SELECT f.id FROM pembiayaan f WHERE f.id = u.id_pembiayaan), r.id_pembiayaan),
      biaya_masuk = coalesce(u.biaya_masuk, r.biaya_masuk),
      sks_diakui = coalesce(u.sks_diakui, r.sks_diakui),
      id_perguruan_tinggi_asal = coalesce((SELECT f.id FROM all_pt f WHERE f.id = u.id_perguruan_tinggi_asal), r.id_perguruan_tinggi_asal),
      id_prodi_asal = coalesce((SELECT f.id_prodi FROM all_prodi f WHERE f.id_prodi = u.id_prodi_asal), r.id_prodi_asal),
      update_at = now() AT TIME ZONE 'UTC',
      user_modified = coalesce(${username}::varchar, r.user_modified)
   FROM jsonb_to_recordset(${JSON.stringify(baris)}::jsonb) AS u(
      id_registrasi uuid, id_feeder uuid, nim varchar, id_prodi uuid, id_periode_masuk numeric, angkatan numeric, tanggal_daftar date,
      id_perguruan_tinggi uuid, id_jenis_pendaftaran int, id_jalur_masuk int, id_pembiayaan int, biaya_masuk numeric, sks_diakui numeric,
      id_perguruan_tinggi_asal uuid, id_prodi_asal uuid
   )
   WHERE r.id_registrasi_mahasiswa = u.id_registrasi
      AND NOT EXISTS (SELECT 1 FROM riwayat_pendidikan x WHERE x.nim = u.nim AND x.id <> r.id)`;

/** Tahun kurikulum dibiarkan kosong, karena sumbernya bukan Feeder. */
const tambahRiwayat = (tx: Tx, baris: BarisRiwayat[], username: string | null) => tx.$executeRaw`
   INSERT INTO riwayat_pendidikan (
      id, id_registrasi_mahasiswa, id_mahasiswa, nim, id_prodi, id_periode_masuk, angkatan, tanggal_daftar, id_perguruan_tinggi,
      id_jenis_pendaftaran, id_jalur_masuk, id_pembiayaan, biaya_masuk, sks_diakui, id_perguruan_tinggi_asal, id_prodi_asal,
      id_sistem_kuliah, id_status_mahasiswa, create_at, user_modified
   )
   SELECT
      u.id_registrasi, u.id_registrasi, m.id, u.nim, u.id_prodi, u.id_periode_masuk, u.angkatan, u.tanggal_daftar, u.id_perguruan_tinggi,
      jp.id, jm.id, pb.id, coalesce(u.biaya_masuk, 0), u.sks_diakui, pt.id, pa.id_prodi,
      ${ID_SISTEM_KULIAH_REGULER}::uuid, CASE WHEN NOT u.sudah_keluar THEN 'A' END, now() AT TIME ZONE 'UTC', ${username}::varchar
   FROM jsonb_to_recordset(${JSON.stringify(baris)}::jsonb) AS u(
      id_registrasi uuid, id_feeder uuid, nim varchar, id_prodi uuid, id_periode_masuk numeric, angkatan numeric, tanggal_daftar date,
      id_perguruan_tinggi uuid, id_jenis_pendaftaran int, id_jalur_masuk int, id_pembiayaan int, biaya_masuk numeric, sks_diakui numeric,
      id_perguruan_tinggi_asal uuid, id_prodi_asal uuid, sudah_keluar boolean
   )
   JOIN mahasiswa m ON m.id_mahasiswa = u.id_feeder
   LEFT JOIN jenis_pendaftaran jp ON jp.id = u.id_jenis_pendaftaran
   LEFT JOIN jalur_masuk jm ON jm.id = u.id_jalur_masuk
   LEFT JOIN pembiayaan pb ON pb.id = u.id_pembiayaan
   LEFT JOIN all_pt pt ON pt.id = u.id_perguruan_tinggi_asal
   LEFT JOIN all_prodi pa ON pa.id_prodi = u.id_prodi_asal
   WHERE NOT EXISTS (SELECT 1 FROM riwayat_pendidikan x WHERE x.id_registrasi_mahasiswa = u.id_registrasi OR x.nim = u.nim)
   ON CONFLICT DO NOTHING`;

/** Mengembalikan jumlah riwayat yang diperbarui dan ditambahkan. */
export const simpanRiwayat = async (tx: Tx, baris: BarisRiwayat[], biodataBaru: BarisBiodata, username: string | null) => {
   await siapkanMahasiswa(tx, baris, biodataBaru, username);
   if (biodataBaru.mahasiswa.length > 0) await simpanBiodata(tx, biodataBaru, username);
   await tautkanRiwayatLewatNim(tx, baris);
   const diperbarui = await perbaruiRiwayat(tx, baris, username);
   const ditambahkan = await tambahRiwayat(tx, baris, username);

   return diperbarui + ditambahkan;
};

export const simpanRiwayatRepository = (prisma: PrismaClient, baris: BarisRiwayat[], biodataBaru: BarisBiodata, username: string | null) =>
   prisma.$transaction((tx) => simpanRiwayat(tx, baris, biodataBaru, username), { timeout: 60_000 });
