import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import {
   alasanTolakDampak,
   alasanTolakPembatalan,
   bangunWherePembatalan,
   cocokKonfirmasi,
   dataAkademikTerpakai,
   nasibBiodata,
   pesanDataAkademik,
   URUTAN_PEMBATALAN,
   type FilterPembatalan,
   type KunciAkademik,
   type StatusNim,
} from "./aturan";

type Db = PrismaClient | Prisma.TransactionClient;
type Nama = { nama: string } | null;

export type PembatalanNimRow = {
   id: string;
   kode_pendaftar: string;
   nama_mahasiswa: string;
   nik: string;
   aktif: boolean;
   periode_pendaftaran: { periode: Nama; gelombang: Nama; jalur_pendaftaran: Nama };
   prodi: { nama: string; jenjang: string } | null;
   jenis_program: { nama: string } | null;
   nim: string;
   lunas_pada: Date | null;
   sudah_mahasiswa: boolean;
   pembatalan: {
      alasan: string;
      dibatalkan_pada: Date;
      dibatalkan_oleh: string | null;
      riwayat_dihapus: boolean;
      biodata_dihapus: boolean;
   } | null;
   status: StatusNim;
};

const selectBaris = {
   id: true,
   kode_pendaftar: true,
   nama_mahasiswa: true,
   nik: true,
   aktif: true,
   jenis_program_periode_pendaftaran: { select: { jenis_program: { select: { nama: true } } } },
   periode_pendaftaran: {
      select: { periode: { select: { nama: true } }, gelombang: { select: { nama: true } }, jalur_pendaftaran: { select: { nama: true } } },
   },
   daftar_ulang_pendaftar: {
      select: {
         nim: true,
         lunas_pada: true,
         program_studi_pendaftaran: { select: { program_studi: { select: { nama: true, tingkat_pend: { select: { jenjang: true } } } } } },
      },
   },
   pembatalan_nim_pendaftar: {
      select: { nim: true, alasan: true, dibatalkan_pada: true, dibatalkan_oleh: true, riwayat_dihapus: true, biodata_dihapus: true },
   },
} satisfies Prisma.pendaftarSelect;

type BarisMentah = Prisma.pendaftarGetPayload<{ select: typeof selectBaris }>;

const keBaris = (r: BarisMentah, terdaftar: Set<string>): PembatalanNimRow => {
   const du = r.daftar_ulang_pendaftar;
   const prodi = du?.program_studi_pendaftaran.program_studi;
   const b = r.pembatalan_nim_pendaftar;
   // NIM yang dibatalkan sudah dikosongkan di daftar ulang; nomornya diambil dari tabel pembatalan.
   const nim = du?.nim ?? b?.nim ?? "";
   return {
      id: r.id,
      kode_pendaftar: r.kode_pendaftar,
      nama_mahasiswa: r.nama_mahasiswa,
      nik: r.nik,
      aktif: r.aktif === "IYA",
      periode_pendaftaran: r.periode_pendaftaran,
      prodi: prodi ? { nama: prodi.nama, jenjang: prodi.tingkat_pend.jenjang } : null,
      jenis_program: r.jenis_program_periode_pendaftaran?.jenis_program ?? null,
      nim,
      lunas_pada: du?.lunas_pada ?? null,
      sudah_mahasiswa: terdaftar.has(nim),
      pembatalan: b
         ? {
              alasan: b.alasan,
              dibatalkan_pada: b.dibatalkan_pada,
              dibatalkan_oleh: b.dibatalkan_oleh,
              riwayat_dihapus: b.riwayat_dihapus === "IYA",
              biodata_dihapus: b.biodata_dihapus === "IYA",
           }
         : null,
      status: b ? "DIBATALKAN" : "AKTIF",
   };
};

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: FilterPembatalan & { take: number; skip: number },
): Promise<{ data: PembatalanNimRow[]; total: number }> => {
   const where = bangunWherePembatalan(filter);
   const [rows, total] = await Promise.all([
      prisma.pendaftar.findMany({ where, orderBy: URUTAN_PEMBATALAN, take: filter.take, skip: filter.skip, select: selectBaris }),
      prisma.pendaftar.count({ where }),
   ]);

   // Satu query untuk NIM satu halaman yang sudah menjadi mahasiswa SIAKAD.
   const nim = rows.map((r) => r.daftar_ulang_pendaftar?.nim).filter((n): n is string => Boolean(n));
   const ada = nim.length ? await prisma.riwayat_pendidikan.findMany({ where: { nim: { in: nim } }, select: { nim: true } }) : [];
   const terdaftar = new Set(ada.map((r) => r.nim));

   return { data: rows.map((r) => keBaris(r, terdaftar)), total };
};

const hitungAkademik = async (db: Db, id_riwayat_pendidikan: string): Promise<Record<KunciAkademik, number>> => {
   const w = { where: { id_riwayat_pendidikan } };
   const hitung = await Promise.all([
      db.krs.count(w),
      db.status_semester.count(w),
      db.presensi_mahasiswa.count(w),
      db.pembimbing_akademik.count(w),
      db.aktivitas_mbkm.count(w),
      db.aktivitas_prestasi.count(w),
      db.matakuliah_konversi.count(w),
      db.peserta_kegiatan_pendukung.count(w),
      db.peserta_wisuda.count(w),
      db.tugas_akhir.count(w),
      db.proposal_tugas_akhir.count(w),
      db.peserta_yudisium.count(w),
      db.lulus_do.count(w),
      // FK transkrip terpasang di kolom `id`, bukan `id_riwayat_pendidikan`; periksa keduanya.
      db.transkrip.count({ where: { OR: [{ id_riwayat_pendidikan }, { id: id_riwayat_pendidikan }] } }),
   ]);
   const [
      krs,
      status_semester,
      presensi_mahasiswa,
      pembimbing_akademik,
      aktivitas_mbkm,
      aktivitas_prestasi,
      matakuliah_konversi,
      peserta_kegiatan_pendukung,
      peserta_wisuda,
      tugas_akhir,
      proposal_tugas_akhir,
      peserta_yudisium,
      lulus_do,
      transkrip,
   ] = hitung;
   return {
      krs,
      status_semester,
      presensi_mahasiswa,
      pembimbing_akademik,
      aktivitas_mbkm,
      aktivitas_prestasi,
      matakuliah_konversi,
      peserta_kegiatan_pendukung,
      peserta_wisuda,
      tugas_akhir,
      proposal_tugas_akhir,
      peserta_yudisium,
      lulus_do,
      transkrip,
   };
};

export type DampakPembatalan = { nim: string; sudah_mahasiswa: boolean; data_akademik: string[]; biodata: "HAPUS" | "PERTAHANKAN" | null };

/** Dampak pembatalan sebelum dikonfirmasi; `{ tolak }` bila NIM tidak bisa dibatalkan, `null` bila pendaftar tidak ada. */
export const getDampakRepository = async (
   prisma: PrismaClient,
   id_pendaftar: string,
): Promise<DampakPembatalan | { tolak: string } | null> => {
   const p = await prisma.pendaftar.findUnique({
      where: { id: id_pendaftar },
      select: { daftar_ulang_pendaftar: { select: { nim: true, lunas_pada: true } }, pembatalan_nim_pendaftar: { select: { id: true } } },
   });
   if (!p) return null;
   const du = p.daftar_ulang_pendaftar;
   const tolak = alasanTolakPembatalan({
      nim: du?.nim ?? null,
      lunas: Boolean(du?.lunas_pada),
      sudahDibatalkan: Boolean(p.pembatalan_nim_pendaftar),
   });
   if (tolak || !du?.nim) return { tolak: tolak ?? "Pendaftar belum memiliki NIM." };

   const riwayat = await prisma.riwayat_pendidikan.findUnique({ where: { nim: du.nim }, select: { id: true, id_mahasiswa: true } });
   if (!riwayat) return { nim: du.nim, sudah_mahasiswa: false, data_akademik: [], biodata: null };

   const [hitung, sisa] = await Promise.all([
      hitungAkademik(prisma, riwayat.id),
      riwayat.id_mahasiswa === null
         ? Promise.resolve(0)
         : prisma.riwayat_pendidikan.count({ where: { id_mahasiswa: riwayat.id_mahasiswa, id: { not: riwayat.id } } }),
   ]);
   const dataAkademik = dataAkademikTerpakai(hitung);
   const tolakAkademik = alasanTolakDampak(dataAkademik);
   if (tolakAkademik) return { tolak: tolakAkademik };
   return { nim: du.nim, sudah_mahasiswa: true, data_akademik: dataAkademik, biodata: nasibBiodata(sisa) };
};

export type HasilBatalNim =
   | { status: "DIBATALKAN"; nim: string; riwayat_dihapus: boolean; biodata_dihapus: boolean }
   | { status: "TIDAK_ADA" }
   | { status: "TOLAK"; kode: 400 | 409; pesan: string; field?: "konfirmasi_nim" };

type BarisKunci = { id: string; nim: string | null; lunas_pada: Date | null; dibatalkan: boolean };

/**
 * Batalkan NIM dalam satu transaksi. Baris daftar ulang dikunci `FOR UPDATE` lebih dulu (generate mahasiswa memakai
 * kunci yang sama), lalu riwayat SIAKAD dikunci sebelum dihapus. NIM di daftar ulang dikosongkan; nomornya tetap hangus karena
 * tersimpan di tabel pembatalan yang ikut dibaca penomoran NIM.
 */
export const batalkanNimRepository = async (
   prisma: PrismaClient,
   p: { id_pendaftar: string; alasan: string; konfirmasi_nim: string; user: string | null },
): Promise<HasilBatalNim> =>
   prisma.$transaction(
      async (tx) => {
         // Kunci dulu, baca sesudahnya: statement yang menunggu FOR UPDATE memakai snapshot lama untuk subquery, sehingga
         // admin kedua akan melihat `dibatalkan = false` padahal pembatalan pertama sudah commit.
         // Raw SQL: Prisma tidak punya penguncian baris (FOR UPDATE). ID dan NIM dikirim sebagai parameter.
         await tx.$queryRaw`SELECT d.id FROM daftar_ulang_pendaftar d WHERE d.id_pendaftar = ${p.id_pendaftar}::uuid FOR UPDATE OF d`;
         const [row] = await tx.$queryRaw<BarisKunci[]>`
            SELECT d.id, d.nim, d.lunas_pada,
                   EXISTS (SELECT 1 FROM pembatalan_nim_pendaftar b WHERE b.id_pendaftar = d.id_pendaftar) AS dibatalkan
              FROM daftar_ulang_pendaftar d
             WHERE d.id_pendaftar = ${p.id_pendaftar}::uuid`;
         if (!row) {
            const ada = await tx.pendaftar.findUnique({ where: { id: p.id_pendaftar }, select: { id: true } });
            return ada ? { status: "TOLAK", kode: 409, pesan: "Pendaftar belum memiliki NIM." } : { status: "TIDAK_ADA" };
         }

         const tolak = alasanTolakPembatalan({ nim: row.nim, lunas: Boolean(row.lunas_pada), sudahDibatalkan: row.dibatalkan });
         if (tolak || !row.nim) return { status: "TOLAK", kode: 409, pesan: tolak ?? "Pendaftar belum memiliki NIM." };
         const nim = row.nim;
         if (!cocokKonfirmasi(p.konfirmasi_nim, nim))
            return { status: "TOLAK", kode: 400, pesan: `Ketik NIM ${nim} untuk konfirmasi.`, field: "konfirmasi_nim" };

         let riwayatDihapus = false;
         let biodataDihapus = false;
         const [riwayat] = await tx.$queryRaw<{ id: string; id_mahasiswa: string | null }[]>`
            SELECT id, id_mahasiswa FROM riwayat_pendidikan WHERE nim = ${nim} FOR UPDATE`;
         if (riwayat) {
            const terpakai = dataAkademikTerpakai(await hitungAkademik(tx, riwayat.id));
            if (terpakai.length > 0) return { status: "TOLAK", kode: 409, pesan: pesanDataAkademik(terpakai) };

            await tx.riwayat_pendidikan.delete({ where: { id: riwayat.id } });
            riwayatDihapus = true;

            const id_mahasiswa = riwayat.id_mahasiswa;
            if (id_mahasiswa !== null && nasibBiodata(await tx.riwayat_pendidikan.count({ where: { id_mahasiswa } })) === "HAPUS") {
               await Promise.all([
                  tx.ayah.deleteMany({ where: { id_mahasiswa } }),
                  tx.ibu.deleteMany({ where: { id_mahasiswa } }),
                  tx.wali.deleteMany({ where: { id_mahasiswa } }),
               ]);
               await tx.mahasiswa.delete({ where: { id: id_mahasiswa } });
               biodataDihapus = true;
            }
         }

         const now = new Date();
         await tx.pembatalan_nim_pendaftar.create({
            data: {
               id_pendaftar: p.id_pendaftar,
               nim,
               alasan: p.alasan.trim(),
               dibatalkan_pada: now,
               dibatalkan_oleh: p.user,
               riwayat_dihapus: riwayatDihapus ? "IYA" : "TIDAK",
               biodata_dihapus: biodataDihapus ? "IYA" : "TIDAK",
               user_modified: p.user,
            },
         });
         await tx.daftar_ulang_pendaftar.update({ where: { id: row.id }, data: { nim: null, update_at: now, user_modified: p.user } });
         await tx.pendaftar.update({ where: { id: p.id_pendaftar }, data: { aktif: "TIDAK" } });

         return { status: "DIBATALKAN", nim, riwayat_dihapus: riwayatDihapus, biodata_dihapus: biodataDihapus };
      },
      { timeout: 15000 },
   );
