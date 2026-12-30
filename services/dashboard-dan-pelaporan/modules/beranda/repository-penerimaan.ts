import type { Prisma, PrismaClient } from "../../../../generated/prisma/client";
import {
   SYARAT_PENDAFTAR,
   calonWhere,
   diterimaWhere,
   getPeminatProdi,
   getPenerimaan,
   pilihanWhere,
   prodiWhere,
   type Lingkup,
} from "./repository";

/** Sama dengan `KODE_SYARAT_ADMINISTRASI` di modul PMB; hanya berkas syarat ini yang diverifikasi. */
const KODE_SYARAT_ADMINISTRASI = "ADM";

const pendaftarWhere = (lingkup: Lingkup): Prisma.pendaftarWhereInput => ({
   ...calonWhere(lingkup),
   ...SYARAT_PENDAFTAR,
   periode_pendaftaran: { id_periode: lingkup.id_periode },
});

export async function getDataPenerimaan(prisma: PrismaClient, lingkup: Lingkup) {
   const pendaftar = pendaftarWhere(lingkup);
   const calon: Prisma.pendaftarWhereInput = { ...calonWhere(lingkup), periode_pendaftaran: { id_periode: lingkup.id_periode } };

   const [tahap, { pilihanPertama, prodi }, semuaPilihan, kuota, daftarUlang, periodePendaftaran, calonPerPeriode, asal, tagihan] =
      await Promise.all([
         getPenerimaan(prisma, lingkup),
         getPeminatProdi(prisma, lingkup),
         prisma.pilihan_prodi_pendaftar.groupBy({
            by: ["id_program_studi"],
            where: {
               ...pilihanWhere(lingkup),
               pendaftar: { ...calonWhere({ id_periode: lingkup.id_periode }), periode_pendaftaran: { id_periode: lingkup.id_periode } },
            },
            _count: { _all: true },
         }),
         prisma.program_studi_pendaftaran.findMany({
            where: { periode_pendaftaran: { id_periode: lingkup.id_periode }, program_studi: prodiWhere(lingkup) },
            select: { id: true, id_program_studi: true, kuota: true },
         }),
         prisma.daftar_ulang_pendaftar.groupBy({
            by: ["id_program_studi_pendaftaran"],
            where: { lunas_pada: { not: null }, pendaftar: diterimaWhere(lingkup) },
            _count: { _all: true },
         }),
         prisma.periode_pendaftaran.findMany({
            where: { id_periode: lingkup.id_periode },
            select: {
               id: true,
               jalur_pendaftaran: { select: { id: true, nama: true } },
               sistem_kuliah: { select: { id: true, nama: true } },
            },
         }),
         prisma.pendaftar.groupBy({ by: ["id_periode_pendaftaran"], where: calon, _count: { _all: true } }),
         getAsal(prisma, pendaftar),
         getTagihan(prisma, pendaftar),
      ]);

   return { tahap, prodi, pilihanPertama, semuaPilihan, kuota, daftarUlang, periodePendaftaran, calonPerPeriode, asal, tagihan };
}

/** Riwayat pendidikan terakhir: satu pendaftar hanya punya satu `pendidikan_pendaftar`. */
async function getAsal(prisma: PrismaClient, pendaftar: Prisma.pendaftarWhereInput) {
   const [perSekolah, perWilayah] = await Promise.all([
      prisma.pendidikan_pendaftar.groupBy({ by: ["id_sekolah", "id_all_pt"], where: { pendaftar }, _count: { _all: true } }),
      prisma.pendidikan_pendaftar.groupBy({ by: ["id_wilayah"], where: { pendaftar }, _count: { _all: true } }),
   ]);
   const [sekolah, perguruanTinggi, wilayah] = await Promise.all([
      prisma.sekolah.findMany({
         where: { id: { in: perSekolah.flatMap((item) => item.id_sekolah ?? []) } },
         select: { id: true, nama: true },
      }),
      prisma.all_pt.findMany({
         where: { id: { in: perSekolah.flatMap((item) => item.id_all_pt ?? []) } },
         select: { id: true, nama: true },
      }),
      prisma.wilayah.findMany({
         where: { id: { in: perWilayah.map((item) => item.id_wilayah) } },
         select: { id: true, nama: true, id_level_wilayah: true, wilayah: { select: { id: true, nama: true } } },
      }),
   ]);
   return { perSekolah, perWilayah, sekolah, perguruanTinggi, wilayah };
}

async function getTagihan(prisma: PrismaClient, pendaftar: Prisma.pendaftarWhereInput) {
   const [memiliki, belumLunas] = await Promise.all([
      prisma.pendaftar.count({ where: { ...pendaftar, tagihan_pendaftar: { some: {} } } }),
      prisma.pendaftar.count({ where: { ...pendaftar, tagihan_pendaftar: { some: { lunas_pada: null } } } }),
   ]);
   return { memiliki, belumLunas };
}

/** Periode akademik yang pendaftarannya AKTIF: yang jadwalnya sedang berjalan lebih dulu, lalu yang terbaru. */
export async function getPeriodePendaftaranAktif(prisma: PrismaClient, hariIni: string) {
   const cari = (jadwal: Prisma.periode_pendaftaranWhereInput) =>
      prisma.periode_pendaftaran.findFirst({
         where: { status: "AKTIF", ...jadwal },
         select: { periode: { select: { id_periode: true, nama: true } } },
         orderBy: { id_periode: "desc" },
      });
   const tanggal = new Date(hariIni);
   const aktif = (await cari({ tanggal_mulai: { lte: tanggal }, tanggal_akhir_daftar_ulang: { gte: tanggal } })) ?? (await cari({}));
   return aktif?.periode ?? null;
}

/** `lingkup.id_periode` harus periode pendaftaran yang aktif. */
export async function getTindakLanjut(prisma: PrismaClient, lingkup: Lingkup) {
   const peminat: Prisma.pendaftarWhereInput = {
      ...calonWhere(lingkup),
      status_bayar_formulir: "TIDAK",
      periode_pendaftaran: { id_periode: lingkup.id_periode },
   };
   const [tahap, dihubungi, syarat] = await Promise.all([
      getPenerimaan(prisma, lingkup),
      prisma.pendaftar.count({ where: { ...peminat, sudah_dihubungi: "IYA" } }),
      prisma.periode_pendaftaran.findMany({
         where: { id_periode: lingkup.id_periode },
         select: {
            id: true,
            syarat_pendaftaran: { where: { wajib: "IYA", jenis_syarat_seleksi: { kode: KODE_SYARAT_ADMINISTRASI } }, select: { id: true } },
         },
      }),
   ]);
   const terverifikasi = await prisma.pendaftar.count({ where: { AND: [pendaftarWhere(lingkup), terverifikasiWhere(syarat)] } });

   return { ...tahap, dihubungi, terverifikasi };
}

/**
 * Sama dengan status TERVERIFIKASI pada `statusVerifikasiSql` di modul PMB: data sudah final, foto valid, tidak ada berkas
 * administrasi yang belum valid, dan semua berkas wajib pada periode pendaftarannya sudah ada.
 */
const terverifikasiWhere = (periode: { id: string; syarat_pendaftaran: { id: string }[] }[]): Prisma.pendaftarWhereInput => ({
   finalisasi_data: "IYA",
   status_verifikasi_foto: "VALID",
   berkas_pendaftar: {
      none: { status_verifikasi: { not: "VALID" }, syarat_pendaftaran: { jenis_syarat_seleksi: { kode: KODE_SYARAT_ADMINISTRASI } } },
   },
   OR: periode.map(({ id, syarat_pendaftaran }) => ({
      id_periode_pendaftaran: id,
      AND: syarat_pendaftaran.map((syarat) => ({ berkas_pendaftar: { some: { id_syarat_pendaftaran: syarat.id } } })),
   })),
});
