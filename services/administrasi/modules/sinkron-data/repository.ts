import { PrismaClient } from "../../../../generated/prisma/client";

export type SekolahRow = {
   npsn: string;
   nama: string;
   alamat: string | null;
   rt: string | null;
   rw: string | null;
   kode_pos: string | null;
   telepon: string | null;
   email: string | null;
   website: string | null;
   akreditasi: string | null;
   id_jenis_sekolah: string | null;
};

export const getJenisSekolahRepository = async (prisma: PrismaClient) => {
   return await prisma.jenis_sekolah.findMany({ select: { id: true, nama: true } });
};

export const createJenisSekolahRepository = async (prisma: PrismaClient, nama: string) => {
   return await prisma.jenis_sekolah.create({ data: { nama }, select: { id: true, nama: true } });
};

/**
 * Upsert sekolah berdasarkan NPSN dalam satu query.
 * Jika NPSN sudah ada, kolom ditimpa nilai Sevima kecuali nilai Sevima kosong (nama selalu ditimpa).
 * id_kecamatan tidak disentuh karena Sevima tidak menyediakan data wilayah.
 *
 * Raw SQL: createMany hanya bisa melewati baris ganda, tidak memperbaruinya, sedangkan upsert bekerja per baris
 * (satu query per sekolah). Semua nilai dikirim sebagai parameter array, dan satu perintah menjaga satu halaman
 * tersimpan seluruhnya atau tidak sama sekali.
 */
export const upsertSekolahRepository = async (prisma: PrismaClient, rows: SekolahRow[]) => {
   if (rows.length === 0) return 0;

   const col = <K extends keyof SekolahRow>(key: K) => rows.map((row) => row[key]);

   return await prisma.$executeRaw`
      insert into sekolah (npsn, nama, alamat, rt, rw, kode_pos, telepon, email, website, akreditasi, id_jenis_sekolah, create_at, update_at)
      select u.npsn, u.nama, u.alamat, u.rt, u.rw, u.kode_pos::numeric, u.telepon, u.email, u.website,
             u.akreditasi::akreditasi_sekolah, u.id_jenis_sekolah::uuid, now(), now()
      from unnest(
         ${col("npsn")}::varchar[], ${col("nama")}::varchar[], ${col("alamat")}::varchar[], ${col("rt")}::varchar[],
         ${col("rw")}::varchar[], ${col("kode_pos")}::varchar[], ${col("telepon")}::varchar[], ${col("email")}::varchar[],
         ${col("website")}::varchar[], ${col("akreditasi")}::varchar[], ${col("id_jenis_sekolah")}::varchar[]
      ) as u(npsn, nama, alamat, rt, rw, kode_pos, telepon, email, website, akreditasi, id_jenis_sekolah)
      on conflict (npsn) do update set
         nama = excluded.nama,
         alamat = coalesce(excluded.alamat, sekolah.alamat),
         rt = coalesce(excluded.rt, sekolah.rt),
         rw = coalesce(excluded.rw, sekolah.rw),
         kode_pos = coalesce(excluded.kode_pos, sekolah.kode_pos),
         telepon = coalesce(excluded.telepon, sekolah.telepon),
         email = coalesce(excluded.email, sekolah.email),
         website = coalesce(excluded.website, sekolah.website),
         akreditasi = coalesce(excluded.akreditasi, sekolah.akreditasi),
         id_jenis_sekolah = coalesce(excluded.id_jenis_sekolah, sekolah.id_jenis_sekolah),
         update_at = now()`;
};
