import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import {
   bangunWhereGenerate,
   PESAN_BELUM_LUNAS,
   PESAN_DI_LUAR_CAKUPAN,
   petaBiodataMahasiswa,
   petaRiwayatPendidikan,
   pilihBiodata,
   ringkasanDariHitungan,
   statusGenerate,
   URUTAN_GENERATE,
   type FilterGenerate,
   type HasilGenerate,
   type Ringkasan,
   type StatusGenerate,
} from "./aturan";

type Db = PrismaClient | Prisma.TransactionClient;
type Cakupan = { id_periode_pendaftaran: string; id_program_studi: string };
type CakupanOpsional = Pick<FilterGenerate, "id_periode_pendaftaran" | "id_program_studi">;

type Nama = { nama: string } | null;

export type GenerateMahasiswaRow = {
   id: string;
   kode_pendaftar: string;
   nama_mahasiswa: string;
   nik: string;
   jenis_kelamin: string;
   jenis_program: { nama: string } | null;
   periode_pendaftaran: { periode: Nama; gelombang: Nama; jalur_pendaftaran: Nama };
   prodi_diterima: { id: string; nama: string; jenjang: string } | null;
   daftar_ulang: { nim: string | null; lunas_pada: Date | null } | null;
   status: StatusGenerate;
};

/** Syarat SQL yang setara dengan `bangunWhereGenerate` tanpa search/status; alias pendaftar = `p`. */
const sqlCakupan = (c: CakupanOpsional) => Prisma.sql`
   p.aktif::text = 'IYA'
   AND NOT EXISTS (SELECT 1 FROM pembatalan_nim_pendaftar b WHERE b.id_pendaftar = p.id)
   AND EXISTS (
      SELECT 1 FROM pilihan_prodi_pendaftar pp
       WHERE pp.id_pendaftar = p.id AND pp.status_lulus::text = 'DITERIMA'
       ${c.id_program_studi ? Prisma.sql`AND pp.id_program_studi = ${c.id_program_studi}::uuid` : Prisma.empty}
   )
   ${c.id_periode_pendaftaran ? Prisma.sql`AND p.id_periode_pendaftaran = ${c.id_periode_pendaftaran}::uuid` : Prisma.empty}`;

/**
 * NIM pendaftar dalam cakupan yang sudah tercatat di `riwayat_pendidikan` (sudah menjadi mahasiswa). Hanya dipakai
 * untuk filter status SIAP/SUDAH dan untuk generate, karena daftarnya bisa besar bila cakupan kosong.
 * Raw SQL (juga jumlahSudahRepository): `nim` di kedua tabel tidak punya relasi di schema.prisma, sehingga join-nya
 * tidak bisa lewat filter relasi. Cakupan dikirim sebagai parameter.
 */
export const nimTerdaftarRepository = async (prisma: Db, c: CakupanOpsional): Promise<string[]> => {
   const rows = await prisma.$queryRaw<{ nim: string }[]>`
      SELECT d.nim
        FROM pendaftar p
        JOIN daftar_ulang_pendaftar d ON d.id_pendaftar = p.id
        JOIN riwayat_pendidikan r ON r.nim = d.nim
       WHERE ${sqlCakupan(c)}`;
   return rows.map((r) => r.nim);
};

/** Jumlah pendaftar dalam cakupan yang sudah menjadi mahasiswa, tanpa memuat daftar NIM. */
const jumlahSudahRepository = async (prisma: PrismaClient, c: CakupanOpsional): Promise<number> => {
   const [row] = await prisma.$queryRaw<{ n: number }[]>`
      SELECT count(*)::int AS n
        FROM pendaftar p
        JOIN daftar_ulang_pendaftar d ON d.id_pendaftar = p.id
        JOIN riwayat_pendidikan r ON r.nim = d.nim
       WHERE ${sqlCakupan(c)}`;
   return Number(row?.n ?? 0);
};

const selectBaris = (idProgramStudi?: string) =>
   ({
      id: true,
      kode_pendaftar: true,
      nama_mahasiswa: true,
      nik: true,
      jenis_kelamin: true,
      jenis_program_periode_pendaftaran: { select: { jenis_program: { select: { nama: true } } } },
      periode_pendaftaran: {
         select: {
            periode: { select: { nama: true } },
            gelombang: { select: { nama: true } },
            jalur_pendaftaran: { select: { nama: true } },
         },
      },
      pilihan_prodi_pendaftar: {
         where: { status_lulus: "DITERIMA", ...(idProgramStudi ? { id_program_studi: idProgramStudi } : {}) },
         orderBy: { pilihan_ke: "asc" },
         take: 1,
         select: { program_studi: { select: { id: true, nama: true, tingkat_pend: { select: { jenjang: true } } } } },
      },
      daftar_ulang_pendaftar: { select: { nim: true, lunas_pada: true } },
   }) satisfies Prisma.pendaftarSelect;

type BarisMentah = Prisma.pendaftarGetPayload<{ select: ReturnType<typeof selectBaris> }>;

const keBaris = (r: BarisMentah, terdaftar: Set<string>): GenerateMahasiswaRow => {
   const du = r.daftar_ulang_pendaftar;
   const prodi = r.pilihan_prodi_pendaftar[0]?.program_studi;
   return {
      id: r.id,
      kode_pendaftar: r.kode_pendaftar,
      nama_mahasiswa: r.nama_mahasiswa,
      nik: r.nik,
      jenis_kelamin: r.jenis_kelamin,
      jenis_program: r.jenis_program_periode_pendaftaran?.jenis_program ?? null,
      periode_pendaftaran: r.periode_pendaftaran,
      prodi_diterima: prodi ? { id: prodi.id, nama: prodi.nama, jenjang: prodi.tingkat_pend.jenjang } : null,
      daftar_ulang: du ? { nim: du.nim, lunas_pada: du.lunas_pada } : null,
      status: statusGenerate({ daftar_ulang: du, sudah_mahasiswa: du?.nim ? terdaftar.has(du.nim) : false }),
   };
};

/** NIM pada baris halaman ini yang sudah ada di `riwayat_pendidikan`. */
const nimTerdaftarDariBaris = async (prisma: PrismaClient, rows: BarisMentah[]): Promise<Set<string>> => {
   const nim = rows.map((r) => r.daftar_ulang_pendaftar?.nim).filter((n): n is string => Boolean(n));
   if (nim.length === 0) return new Set();
   const ada = await prisma.riwayat_pendidikan.findMany({ where: { nim: { in: nim } }, select: { nim: true } });
   return new Set(ada.map((r) => r.nim));
};

export const getAllRepository = async (
   prisma: PrismaClient,
   filter: FilterGenerate & { take: number; skip: number },
): Promise<{ data: GenerateMahasiswaRow[]; total: number }> => {
   const butuhNim = filter.status === "SIAP" || filter.status === "SUDAH";
   const where = bangunWhereGenerate(filter, butuhNim ? await nimTerdaftarRepository(prisma, filter) : []);

   const [rows, total] = await Promise.all([
      prisma.pendaftar.findMany({
         where,
         orderBy: URUTAN_GENERATE,
         take: filter.take,
         skip: filter.skip,
         select: selectBaris(filter.id_program_studi),
      }),
      prisma.pendaftar.count({ where }),
   ]);

   const terdaftar = await nimTerdaftarDariBaris(prisma, rows);
   return { data: rows.map((r) => keBaris(r, terdaftar)), total };
};

export const getRingkasanRepository = async (prisma: PrismaClient, c: CakupanOpsional): Promise<Ringkasan> => {
   const hitung = (status: StatusGenerate | "") => prisma.pendaftar.count({ where: bangunWhereGenerate({ ...c, status }, []) });

   // Status SIAP dengan daftar NIM kosong = semua yang lunas ber-NIM, termasuk yang sudah jadi mahasiswa.
   const [diterima, belum_daftar_ulang, menunggu_pembayaran, lunas_ber_nim, sudah] = await Promise.all([
      hitung(""),
      hitung("BELUM_DAFTAR_ULANG"),
      hitung("MENUNGGU_PEMBAYARAN"),
      hitung("SIAP"),
      jumlahSudahRepository(prisma, c),
   ]);
   return ringkasanDariHitungan({ diterima, belum_daftar_ulang, menunggu_pembayaran, lunas_ber_nim, sudah });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const [periode, prodiPendaftaran] = await Promise.all([
      prisma.periode_pendaftaran.findMany({
         where: { program_studi_pendaftaran: { some: {} } },
         orderBy: [{ tanggal_mulai: "desc" }, { id: "asc" }],
         select: {
            id: true,
            id_periode: true,
            tanggal_mulai: true,
            periode: { select: { nama: true } },
            gelombang: { select: { nama: true } },
            jalur_pendaftaran: { select: { nama: true } },
            program_studi_pendaftaran: { select: { id_program_studi: true }, distinct: ["id_program_studi"] },
         },
      }),
      prisma.program_studi.findMany({
         where: { program_studi_pendaftaran: { some: {} } },
         orderBy: { nama: "asc" },
         select: {
            id: true,
            nama: true,
            tingkat_pend: { select: { jenjang: true } },
            kurikulum_prodi: {
               orderBy: { tahun_kurikulum: { tahun: "desc" } },
               select: { tahun_kurikulum: { select: { id: true, tahun: true, keterangan: true } } },
            },
         },
      }),
   ]);

   return {
      periode_pendaftaran: periode.map(({ program_studi_pendaftaran, id_periode, ...p }) => ({
         ...p,
         id_periode: Number(id_periode),
         id_program_studi: program_studi_pendaftaran.map((x) => x.id_program_studi),
      })),
      program_studi: prodiPendaftaran.map((p) => ({
         id: p.id,
         nama: p.nama,
         jenjang: p.tingkat_pend.jenjang,
         tahun_kurikulum: p.kurikulum_prodi.map(({ tahun_kurikulum: t }) => ({
            id: t.id,
            tahun: Number(t.tahun),
            keterangan: t.keterangan,
         })),
      })),
   };
};

export const getKurikulumProdiRepository = async (prisma: Db, id_program_studi: string, id_tahun_kurikulum: string) =>
   prisma.kurikulum_prodi.findUnique({
      where: { id_tahun_kurikulum_id_program_studi: { id_tahun_kurikulum, id_program_studi } },
      select: { id: true },
   });

/** Semua pendaftar cakupan tanpa paging, untuk dipilah sebelum generate. */
export const getTargetRepository = async (
   prisma: PrismaClient,
   p: Cakupan,
): Promise<{ id: string; kode: string; status: StatusGenerate }[]> => {
   const nimTerdaftar = await nimTerdaftarRepository(prisma, p);
   const rows = await prisma.pendaftar.findMany({
      where: bangunWhereGenerate(p, nimTerdaftar),
      orderBy: URUTAN_GENERATE,
      select: selectBaris(p.id_program_studi),
   });
   const terdaftar = new Set(nimTerdaftar);
   return rows.map((r) => {
      const b = keBaris(r, terdaftar);
      return { id: b.id, kode: b.kode_pendaftar, status: b.status };
   });
};

type BarisKunci = {
   nim: string | null;
   lunas_pada: Date | null;
   aktif: string;
   nik: string;
   id_periode_pendaftaran: string;
   id_program_studi: string;
   dibatalkan: boolean;
};

const angka = (d: Prisma.Decimal | number | null | undefined): number | null => (d === null || d === undefined ? null : Number(d));

/**
 * Salin satu pendaftar ke mahasiswa + riwayat pendidikan dalam satu transaksi. Baris daftar ulang dikunci `FOR UPDATE`
 * agar proses ganda menunggu lalu melihat NIM sudah terdaftar; NIK dikunci advisory agar biodata tidak terduplikasi.
 */
export const generateSatuRepository = async (
   prisma: PrismaClient,
   p: Cakupan & { id_pendaftar: string; id_tahun_kurikulum: string; id_kurikulum_prodi: string; user: string },
): Promise<HasilGenerate> =>
   prisma.$transaction(
      async (tx) => {
         // Kunci dulu, baca sesudahnya. Di READ COMMITTED, statement yang menunggu FOR UPDATE memakai snapshot lama untuk
         // kolom tabel lain dan subquery (pembatalan NIM tidak meng-UPDATE baris daftar ulang), jadi statusnya harus dibaca ulang.
         // Raw SQL: Prisma tidak punya FOR UPDATE maupun advisory lock. ID dan NIK dikirim sebagai parameter.
         await tx.$queryRaw`SELECT d.id FROM daftar_ulang_pendaftar d WHERE d.id_pendaftar = ${p.id_pendaftar}::uuid FOR UPDATE OF d`;
         const [row] = await tx.$queryRaw<BarisKunci[]>`
            SELECT d.nim, d.lunas_pada, p.aktif::text AS aktif, p.nik, psp.id_periode_pendaftaran::text AS id_periode_pendaftaran,
                   psp.id_program_studi::text AS id_program_studi,
                   EXISTS (SELECT 1 FROM pembatalan_nim_pendaftar b WHERE b.id_pendaftar = d.id_pendaftar) AS dibatalkan
              FROM daftar_ulang_pendaftar d
              JOIN pendaftar p ON p.id = d.id_pendaftar
              JOIN program_studi_pendaftaran psp ON psp.id = d.id_program_studi_pendaftaran
             WHERE d.id_pendaftar = ${p.id_pendaftar}::uuid`;
         if (!row || row.id_periode_pendaftaran !== p.id_periode_pendaftaran || row.id_program_studi !== p.id_program_studi)
            return { status: "GAGAL", pesan: PESAN_DI_LUAR_CAKUPAN };
         if (row.dibatalkan) return { status: "GAGAL", pesan: "NIM sudah dibatalkan." };
         if (row.aktif !== "IYA") return { status: "GAGAL", pesan: "Pendaftar nonaktif." };
         if (!row.lunas_pada || !row.nim) return { status: "GAGAL", pesan: PESAN_BELUM_LUNAS };

         const nim = row.nim;
         if (await tx.riwayat_pendidikan.findUnique({ where: { nim }, select: { id: true } })) return { status: "SUDAH" };

         const nik = row.nik.trim();
         await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`mahasiswa:nik:${nik}`}))`;

         const s = await tx.pendaftar.findUniqueOrThrow({
            where: { id: p.id_pendaftar },
            select: {
               nama_mahasiswa: true,
               jenis_kelamin: true,
               tempat_lahir: true,
               tanggal_lahir: true,
               id_agama: true,
               nik: true,
               nisn: true,
               npwp: true,
               id_negara: true,
               jalan: true,
               dusun: true,
               rt: true,
               rw: true,
               kelurahan: true,
               kode_pos: true,
               id_wilayah: true,
               id_jenis_tinggal: true,
               id_alat_transportasi: true,
               telepon: true,
               handphone: true,
               email: true,
               penerima_kps: true,
               nomor_kps: true,
               id_suku: true,
               berat_badan: true,
               tinggi_badan: true,
               golongan_darah: true,
               nomor_kk: true,
               id_jas_almamater: true,
               tanggal_daftar: true,
               kebutuhan_khusus_pendaftar: { select: { id_kebutuhan_khusus: true } },
               ayah_pendaftar: {
                  select: {
                     nik: true,
                     nama: true,
                     tanggal_lahir: true,
                     id_pendidikan: true,
                     id_pekerjaan: true,
                     id_penghasilan: true,
                     id_kebutuhan_khusus: true,
                  },
               },
               ibu_pendaftar: {
                  select: {
                     nik: true,
                     nama: true,
                     tanggal_lahir: true,
                     id_pendidikan: true,
                     id_pekerjaan: true,
                     id_penghasilan: true,
                     id_kebutuhan_khusus: true,
                  },
               },
               pendidikan_pendaftar: { select: { id_all_pt: true, id_all_prodi: true } },
               tagihan_pendaftar: { where: { jenis: "DAFTAR_ULANG" }, select: { nominal: true } },
               periode_pendaftaran: {
                  select: {
                     id_periode: true,
                     id_sistem_kuliah: true,
                     id_jalur_pendaftaran: true,
                     jalur_pendaftaran: { select: { id_jalur_masuk: true, id_jenis_pendaftaran: true } },
                  },
               },
            },
         });

         // wali_pendaftar tidak punya relasi Prisma ke pendaftar.
         const wali_pendaftar = await tx.wali_pendaftar.findUnique({
            where: { id_pendaftar: p.id_pendaftar },
            select: { nama: true, tanggal_lahir: true, id_pendidikan: true, id_pekerjaan: true, id_penghasilan: true },
         });

         const now = new Date();
         const lama = await tx.mahasiswa.findFirst({ where: { nik }, orderBy: { id: "desc" }, select: { id: true } });
         const {
            tanggal_daftar,
            ayah_pendaftar,
            ibu_pendaftar,
            pendidikan_pendaftar,
            tagihan_pendaftar,
            periode_pendaftaran,
            kode_pos,
            berat_badan,
            tinggi_badan,
            ...biodata
         } = s;
         const nisn = biodata.nisn.trim();
         const pemakaiNisn =
            lama || !nisn
               ? null
               : await tx.mahasiswa.findFirst({
                    where: { nisn },
                    select: { riwayat_pendidikan: { select: { nim: true }, orderBy: { id: "desc" }, take: 1 } },
                 });
         const pilihan = pilihBiodata({
            idLama: lama?.id ?? null,
            nisnDipakaiNim: pemakaiNisn ? (pemakaiNisn.riwayat_pendidikan[0]?.nim ?? "") : null,
         });
         if (pilihan.aksi === "GAGAL") return { status: "GAGAL", pesan: pilihan.pesan };

         const id_mahasiswa =
            pilihan.aksi === "LAMA"
               ? pilihan.id
               : (
                    await tx.mahasiswa.create({
                       data: petaBiodataMahasiswa(
                          {
                             ...biodata,
                             nik,
                             kode_pos: Number(kode_pos),
                             berat_badan: angka(berat_badan),
                             tinggi_badan: angka(tinggi_badan),
                          },
                          p.user,
                          now,
                       ),
                       select: { id: true },
                    })
                 ).id;

         // Data orang tua/wali yang sudah ada pada biodata lama tidak ditimpa.
         if (ayah_pendaftar) await tx.ayah.upsert({ where: { id_mahasiswa }, create: { id_mahasiswa, ...ayah_pendaftar }, update: {} });
         if (ibu_pendaftar) await tx.ibu.upsert({ where: { id_mahasiswa }, create: { id_mahasiswa, ...ibu_pendaftar }, update: {} });
         if (wali_pendaftar) await tx.wali.upsert({ where: { id_mahasiswa }, create: { id_mahasiswa, ...wali_pendaftar }, update: {} });

         await tx.riwayat_pendidikan.create({
            data: petaRiwayatPendidikan(
               {
                  id_mahasiswa,
                  nim,
                  id_prodi: p.id_program_studi,
                  id_tahun_kurikulum: p.id_tahun_kurikulum,
                  id_kurikulum_prodi: p.id_kurikulum_prodi,
                  tanggal_daftar,
                  periode: {
                     id_periode: Number(periode_pendaftaran.id_periode),
                     id_sistem_kuliah: periode_pendaftaran.id_sistem_kuliah,
                     id_jalur_pendaftaran: periode_pendaftaran.id_jalur_pendaftaran,
                     jalur: periode_pendaftaran.jalur_pendaftaran,
                  },
                  biaya_daftar_ulang: angka(tagihan_pendaftar[0]?.nominal),
                  asal: pendidikan_pendaftar,
               },
               p.user,
               now,
            ),
         });

         return { status: "DIBUAT", nim, biodata: lama ? "LAMA" : "BARU" };
      },
      { timeout: 15000 },
   );
