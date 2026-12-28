import { Prisma, type PrismaClient } from "../../../../generated/prisma/client";
import type { BarisBiodata, BarisOrangTua } from "./biodata";

type Tx = Prisma.TransactionClient;

export const getJumlahMahasiswaRepository = (prisma: PrismaClient) => prisma.mahasiswa.count({ where: { id_mahasiswa: { not: null } } });

/**
 * ID Feeder pertama pada tiap halaman.
 *
 * Raw SQL: Prisma tidak mendukung window function. Alternatifnya mengambil semua ID ke memori atau satu query
 * per halaman, yang batasnya bisa bergeser bila ada mahasiswa baru di tengah jalan. `perHalaman` dikirim sebagai parameter.
 */
export const getBatasHalamanRepository = async (prisma: PrismaClient, perHalaman: number) => {
   const baris = await prisma.$queryRaw<{ id: string }[]>`
      SELECT id_mahasiswa::text AS id
      FROM (SELECT id_mahasiswa, row_number() OVER (ORDER BY id_mahasiswa) AS urutan FROM mahasiswa WHERE id_mahasiswa IS NOT NULL) m
      WHERE (urutan - 1) % ${perHalaman}::int = 0
      ORDER BY id_mahasiswa`;

   return baris.map((item) => item.id);
};

export const getIdFeederRepository = async (prisma: PrismaClient, awal: string, akhir: string | undefined) => {
   const baris = await prisma.mahasiswa.findMany({
      where: { id_mahasiswa: { gte: awal, ...(akhir && { lt: akhir }) } },
      select: { id_mahasiswa: true },
   });

   return baris.flatMap((item) => item.id_mahasiswa ?? []);
};

/**
 * Nilai Feeder menimpa SIAKAD kecuali kosong. Kode referensi dicari lagi di tabelnya, sehingga kode
 * yang belum dikenal SIAKAD diperlakukan sebagai kosong dan tidak menggagalkan seluruh halaman.
 *
 * Raw SQL: updateMany memberi nilai yang sama ke semua baris, sedangkan di sini tiap mahasiswa punya nilai sendiri
 * dan coalesce merujuk kolom lama. Dengan update per baris, satu halaman menjadi 500 query dalam satu transaksi.
 * Data dikirim sebagai satu parameter JSON.
 */
const updateMahasiswa = (tx: Tx, baris: BarisBiodata["mahasiswa"], username: string | null) => tx.$executeRaw`
   UPDATE mahasiswa m SET
      nama_mahasiswa = coalesce(u.nama_mahasiswa, m.nama_mahasiswa),
      jenis_kelamin = coalesce(u.jenis_kelamin::"JenisKelamin", m.jenis_kelamin),
      tempat_lahir = coalesce(u.tempat_lahir, m.tempat_lahir),
      tanggal_lahir = coalesce(u.tanggal_lahir, m.tanggal_lahir),
      id_agama = coalesce((SELECT r.id FROM agama r WHERE r.id = u.id_agama), m.id_agama),
      nik = coalesce(u.nik, m.nik),
      nisn = coalesce(u.nisn, m.nisn),
      npwp = coalesce(u.npwp, m.npwp),
      id_negara = coalesce((SELECT r.id FROM negara r WHERE r.id = u.id_negara), m.id_negara),
      jalan = coalesce(u.jalan, m.jalan),
      dusun = coalesce(u.dusun, m.dusun),
      rt = coalesce(u.rt, m.rt),
      rw = coalesce(u.rw, m.rw),
      kelurahan = coalesce(u.kelurahan, m.kelurahan),
      kode_pos = coalesce(u.kode_pos, m.kode_pos),
      id_wilayah = coalesce((SELECT r.id FROM wilayah r WHERE r.id = u.id_wilayah), m.id_wilayah),
      id_jenis_tinggal = coalesce((SELECT r.id FROM jenis_tinggal r WHERE r.id = u.id_jenis_tinggal), m.id_jenis_tinggal),
      id_alat_transportasi = coalesce((SELECT r.id FROM alat_transportasi r WHERE r.id = u.id_alat_transportasi), m.id_alat_transportasi),
      telepon = coalesce(u.telepon, m.telepon),
      handphone = coalesce(u.handphone, m.handphone),
      email = coalesce(u.email, m.email),
      penerima_kps = coalesce(u.penerima_kps::iya_tidak, m.penerima_kps),
      nomor_kps = coalesce(u.nomor_kps, m.nomor_kps),
      id_kebutuhan_khusus = coalesce((SELECT r.id FROM kebutuhan_khusus r WHERE r.id = u.id_kebutuhan_khusus), m.id_kebutuhan_khusus),
      update_at = now() AT TIME ZONE 'UTC',
      user_modified = coalesce(${username}::varchar, m.user_modified)
   FROM jsonb_to_recordset(${JSON.stringify(baris)}::jsonb) AS u(
      id_feeder uuid, nama_mahasiswa varchar, jenis_kelamin varchar, tempat_lahir varchar, tanggal_lahir date, id_agama int,
      nik varchar, nisn varchar, npwp varchar, id_negara varchar, jalan varchar, dusun varchar, rt varchar, rw varchar,
      kelurahan varchar, kode_pos numeric, id_wilayah varchar, id_jenis_tinggal int, id_alat_transportasi int, telepon varchar,
      handphone varchar, email varchar, penerima_kps varchar, nomor_kps varchar, id_kebutuhan_khusus int
   )
   WHERE m.id_mahasiswa = u.id_feeder`;

const sumberOrangTua = (baris: BarisOrangTua[]) => Prisma.sql`
   FROM jsonb_to_recordset(${JSON.stringify(baris)}::jsonb) AS u(
      id_feeder uuid, nama varchar, nik varchar, tanggal_lahir date,
      id_pendidikan int, id_pekerjaan int, id_penghasilan int, id_kebutuhan_khusus int
   )
   JOIN mahasiswa m ON m.id_mahasiswa = u.id_feeder
   LEFT JOIN jenjang_pend pd ON pd.id = u.id_pendidikan
   LEFT JOIN pekerjaan pk ON pk.id = u.id_pekerjaan
   LEFT JOIN penghasilan ph ON ph.id = u.id_penghasilan
   LEFT JOIN kebutuhan_khusus kk ON kk.id = u.id_kebutuhan_khusus`;

/**
 * Raw SQL (juga upsertWali): createMany tidak bisa memperbarui baris yang sudah ada, dan upsert bekerja per baris.
 * Data dikirim sebagai satu parameter JSON. Prisma.raw aman karena namaTabel dibatasi tipe "ayah" | "ibu" dan
 * hanya diisi literal di simpanBiodata; nama tabel memang tidak bisa dijadikan parameter.
 */
const upsertAyahIbu = (tx: Tx, namaTabel: "ayah" | "ibu", baris: BarisOrangTua[]) => {
   const tabel = Prisma.raw(namaTabel);

   return tx.$executeRaw`
      INSERT INTO ${tabel} AS t (id_mahasiswa, nama, nik, tanggal_lahir, id_pendidikan, id_pekerjaan, id_penghasilan, id_kebutuhan_khusus)
      SELECT m.id, u.nama, u.nik, u.tanggal_lahir, pd.id, pk.id, ph.id, kk.id
      ${sumberOrangTua(baris)}
      ON CONFLICT (id_mahasiswa) DO UPDATE SET
         nama = excluded.nama,
         nik = coalesce(excluded.nik, t.nik),
         tanggal_lahir = coalesce(excluded.tanggal_lahir, t.tanggal_lahir),
         id_pendidikan = coalesce(excluded.id_pendidikan, t.id_pendidikan),
         id_pekerjaan = coalesce(excluded.id_pekerjaan, t.id_pekerjaan),
         id_penghasilan = coalesce(excluded.id_penghasilan, t.id_penghasilan),
         id_kebutuhan_khusus = coalesce(excluded.id_kebutuhan_khusus, t.id_kebutuhan_khusus)`;
};

const upsertWali = (tx: Tx, baris: BarisOrangTua[]) => tx.$executeRaw`
   INSERT INTO wali AS t (id_mahasiswa, nama, tanggal_lahir, id_pendidikan, id_pekerjaan, id_penghasilan)
   SELECT m.id, u.nama, u.tanggal_lahir, pd.id, pk.id, ph.id
   ${sumberOrangTua(baris)}
   ON CONFLICT (id_mahasiswa) DO UPDATE SET
      nama = excluded.nama,
      tanggal_lahir = coalesce(excluded.tanggal_lahir, t.tanggal_lahir),
      id_pendidikan = coalesce(excluded.id_pendidikan, t.id_pendidikan),
      id_pekerjaan = coalesce(excluded.id_pekerjaan, t.id_pekerjaan),
      id_penghasilan = coalesce(excluded.id_penghasilan, t.id_penghasilan)`;

/** Mengembalikan jumlah mahasiswa yang diperbarui. */
export const simpanBiodata = async (tx: Tx, biodata: BarisBiodata, username: string | null) => {
   const jumlah = await updateMahasiswa(tx, biodata.mahasiswa, username);
   await upsertAyahIbu(tx, "ayah", biodata.ayah);
   await upsertAyahIbu(tx, "ibu", biodata.ibu);
   await upsertWali(tx, biodata.wali);

   return jumlah;
};

export const simpanBiodataRepository = (prisma: PrismaClient, biodata: BarisBiodata, username: string | null) =>
   prisma.$transaction((tx) => simpanBiodata(tx, biodata, username), { timeout: 60_000 });
