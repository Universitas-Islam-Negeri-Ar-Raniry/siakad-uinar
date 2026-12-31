import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper, formatJam } from "../../../helpers/date";
import { bumpCacheVersion, forgetByPatternDebounced, getCacheVersion, remember } from "../../../helpers/redis/cache";
import { krsCacheScope } from "../../../helpers/redis/cache-key";
import {
   ajukanKrsRepository,
   getDaftarKelasRepository,
   getKelasKuliahRepository,
   getKrsDetailMilikMahasiswaRepository,
   getKrsRepository,
   getMatakuliahTerambilRepository,
   getPeriodeAktifRepository,
   getRiwayatPendidikanRepository,
   getStatusSemesterRepository,
   hapusKelasRepository,
   KapasitasKelasPenuhError,
   KrsTidakDapatDiubahError,
   tambahKelasRepository,
} from "./repository";

/** Status mahasiswa yang boleh mengisi KRS (sama dengan aturan di service akademik). */
const STATUS_BOLEH_KRS = ["A", "M"];

// ---------------------------------------------------------------------------
// Response helpers
// ---------------------------------------------------------------------------

const sendError = (reply: FastifyReply, status: 400 | 401 | 404, message: string) =>
   reply.status(status).send({
      success: false,
      message,
   });

// ---------------------------------------------------------------------------
// Konteks pengisian KRS
// ---------------------------------------------------------------------------

type RiwayatPendidikan = NonNullable<Awaited<ReturnType<typeof getRiwayatPendidikanRepository>>>;
type PeriodeAktif = NonNullable<Awaited<ReturnType<typeof getPeriodeAktifRepository>>>;
type StatusSemester = Awaited<ReturnType<typeof getStatusSemesterRepository>>;
type Krs = Awaited<ReturnType<typeof getKrsRepository>>;

interface KonteksKrs {
   riwayatPendidikan: RiwayatPendidikan;
   periode: PeriodeAktif | null;
   idPeriode: number;
   statusSemester: StatusSemester;
}

/** Periode aktif jarang berubah tetapi dibaca di setiap request KRS, jadi di-cache bersama selama 60 detik. */
const getPeriodeAktif = (prisma: PrismaClient) =>
   remember({
      key: "krs:periode-aktif",
      ttl: 60,
      callback: async () => await getPeriodeAktifRepository(prisma),
   });

const getKonteks = async (prisma: PrismaClient, nim: string): Promise<KonteksKrs | null> => {
   const [riwayatPendidikan, periode] = await Promise.all([getRiwayatPendidikanRepository(prisma, nim), getPeriodeAktif(prisma)]);

   if (!riwayatPendidikan) {
      return null;
   }

   const idPeriode = Number(periode?.id_periode ?? 0);
   const statusSemester = idPeriode ? await getStatusSemesterRepository(prisma, riwayatPendidikan.id, idPeriode) : null;

   return { riwayatPendidikan, periode, idPeriode, statusSemester };
};

/** Alasan KRS tidak dapat diubah, atau null jika boleh diubah. */
const getAlasanTidakBisaDiubah = (konteks: KonteksKrs, krs: Krs): string | null => {
   if (!konteks.periode) {
      return "Tidak ada periode akademik yang aktif.";
   }

   if (!konteks.statusSemester) {
      return "Status semester Anda pada periode ini belum tersedia. Silakan hubungi bagian akademik.";
   }

   if (!STATUS_BOLEH_KRS.includes(konteks.statusSemester.id_status_mahasiswa)) {
      return `Status Anda pada periode ini (${konteks.statusSemester.status_mahasiswa.nama ?? konteks.statusSemester.id_status_mahasiswa}) tidak memungkinkan pengisian KRS.`;
   }

   if (krs && krs.status !== "DRAFT") {
      return "KRS sudah diajukan dan tidak dapat diubah lagi.";
   }

   return null;
};

const hitungSks = (sks: Array<{ toString(): string } | number | string>): number =>
   sks.reduce<number>((total, item) => total + Number(item), 0);

// ---------------------------------------------------------------------------
// Bentrok jadwal
// ---------------------------------------------------------------------------

/**
 * Extension di prisma/prisma.ts mengubah semua Date hasil query menjadi string ISO saat runtime,
 * walaupun tipe Prisma tetap menyebut Date. Karena itu nilai tanggal/waktu selalu dibungkus new Date().
 */
interface JadwalSesi {
   tanggal: Date | string;
   jam_mulai: { waktu: Date | string } | null;
   jam_selesai: { waktu: Date | string } | null;
}

/** Kolom TIME disimpan sebagai 1970-01-01T..Z, jadi dibaca dengan UTC. */
const toMenit = (waktu: Date | string): number => {
   const date = new Date(waktu);
   return date.getUTCHours() * 60 + date.getUTCMinutes();
};

/** Kolom DATE disimpan sebagai tengah malam UTC, jadi hari dibaca dengan UTC. */
const getHariUtc = (tanggal: Date | string): number => new Date(tanggal).getUTCDay();

/**
 * Dua sesi bentrok jika jatuh pada hari yang sama dalam seminggu dan rentang jamnya beririsan.
 * Aturan ini sama dengan service akademik.
 */
const isJadwalBentrok = (a: JadwalSesi, b: JadwalSesi): boolean => {
   if (!a.jam_mulai || !a.jam_selesai || !b.jam_mulai || !b.jam_selesai) return false;
   if (getHariUtc(a.tanggal) !== getHariUtc(b.tanggal)) return false;

   return toMenit(a.jam_mulai.waktu) < toMenit(b.jam_selesai.waktu) && toMenit(a.jam_selesai.waktu) > toMenit(b.jam_mulai.waktu);
};

const isKelasBentrok = (a: JadwalSesi[], b: JadwalSesi[]): boolean =>
   a.some((jadwalA) => b.some((jadwalB) => isJadwalBentrok(jadwalA, jadwalB)));

// ---------------------------------------------------------------------------
// Cache
// ---------------------------------------------------------------------------

/**
 * Invalidasi setelah KRS berubah:
 * - Cache milik mahasiswa (pengisian KRS, riwayat KRS, kurikulum, jadwal) memakai nomor versi per NIM,
 *   jadi cukup menaikkan versi (O(1), tanpa SCAN). Cache versi lama kedaluwarsa sendiri.
 * - Cache bersama di service akademik dihapus dengan SCAN yang dibatasi paling sering sekali per 5 detik
 *   dan tidak ditunggu, agar tidak membebani Redis saat ribuan mahasiswa mengisi KRS bersamaan.
 */
const forgetCacheKrs = async (nim: string) => {
   await bumpCacheVersion(krsCacheScope(nim));

   forgetByPatternDebounced("GET:/portal/mahasiswa/pengisian-kartu-rencana-studi*");
   forgetByPatternDebounced("GET:/portal/mahasiswa/kartu-rencana-studi*");
};

// ---------------------------------------------------------------------------
// GET /akademik/pengisian-krs
// ---------------------------------------------------------------------------

const formatJadwal = (jadwal: (JadwalSesi & { ruang_kuliah: { kode: string; nama: string | null } | null }) | undefined) =>
   jadwal
      ? {
           tanggal: DateHelper.toISODate(jadwal.tanggal),
           jam_mulai: jadwal.jam_mulai ? formatJam(jadwal.jam_mulai.waktu) : null,
           jam_selesai: jadwal.jam_selesai ? formatJam(jadwal.jam_selesai.waktu) : null,
           ruang: jadwal.ruang_kuliah,
        }
      : null;

export const getKrsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) {
      return sendError(reply, 401, "Sesi login tidak valid");
   }

   const data = await remember({
      key: `GET:/akademik/pengisian-krs:${nim}:v${await getCacheVersion(krsCacheScope(nim))}`,
      callback: async () => {
         const konteks = await getKonteks(prisma, nim);

         if (!konteks) {
            return null;
         }

         const krs = konteks.idPeriode ? await getKrsRepository(prisma, konteks.riwayatPendidikan.id, konteks.idPeriode) : null;
         const kelas = krs?.krs_detail ?? [];
         const totalSks = hitungSks(kelas.map((item) => item.kelas_kuliah.matakuliah.sks));
         const batasSks = Number(konteks.statusSemester?.sks_semester ?? 0);
         const alasan = getAlasanTidakBisaDiubah(konteks, krs);

         return {
            periode: konteks.periode,
            status_semester: konteks.statusSemester
               ? {
                    semester: konteks.statusSemester.semester,
                    id_status_mahasiswa: konteks.statusSemester.id_status_mahasiswa,
                    nama_status_mahasiswa: konteks.statusSemester.status_mahasiswa.nama,
                 }
               : null,
            krs: krs ? { id: krs.id, status: krs.status, catatan: krs.catatan } : null,
            kelas: kelas.map(({ id, status, kelas_kuliah }) => ({
               id,
               status,
               id_kelas_kuliah: kelas_kuliah.id,
               nama_kelas: kelas_kuliah.nama,
               matakuliah: kelas_kuliah.matakuliah,
               semester: kelas_kuliah.matakuliah_kurikulum.semester,
               jadwal: formatJadwal(kelas_kuliah.kelas_kuliah_jadwal[0]),
            })),
            batas_sks: batasSks,
            total_sks: totalSks,
            sisa_sks: Math.max(batasSks - totalSks, 0),
            bisa_diubah: alasan === null,
            alasan,
         };
      },
   });

   if (!data) {
      return sendError(reply, 404, "Data tidak ditemukan");
   }

   return reply.send({
      success: true,
      data,
   });
};

// ---------------------------------------------------------------------------
// GET /akademik/pengisian-krs/daftar-kelas
// ---------------------------------------------------------------------------

const getGenapGanjil = (idPeriode: number): "genap" | "ganjil" | "" => {
   switch (String(idPeriode).at(-1)) {
      case "1":
         return "ganjil";
      case "2":
         return "genap";
      default:
         return "";
   }
};

/**
 * Daftar kelas dasar dipakai bersama oleh semua mahasiswa dengan prodi, kurikulum, sistem kuliah, dan periode
 * yang sama, di-cache hanya 5 detik. Saat ribuan mahasiswa membuka halaman bersamaan, database cukup menjalankan
 * satu query per kelompok per 5 detik (ditambah single-flight di remember()).
 * Sisa kapasitas bisa tertinggal paling lama 5 detik; penjaga kapasitas yang sebenarnya ada di transaksi POST.
 */
const DAFTAR_KELAS_TTL_SECONDS = 5;

const getDaftarKelasBersama = (
   prisma: PrismaClient,
   filter: { id_program_studi: string; id_tahun_kurikulum: string; id_sistem_kuliah: string | null; id_periode: number },
) =>
   remember({
      key: `krs:daftar-kelas:${filter.id_periode}:${filter.id_program_studi}:${filter.id_tahun_kurikulum}:${filter.id_sistem_kuliah ?? "semua"}`,
      ttl: DAFTAR_KELAS_TTL_SECONDS,
      callback: async () => {
         const results = await getDaftarKelasRepository(prisma, { ...filter, genap_ganjil: getGenapGanjil(filter.id_periode) });

         return results.map(({ kelas_kuliah }) => ({
            id: kelas_kuliah.id,
            nama_kelas: kelas_kuliah.nama,
            matakuliah: kelas_kuliah.matakuliah,
            semester: kelas_kuliah.matakuliah_kurikulum.semester,
            status_matakuliah: kelas_kuliah.matakuliah_kurikulum.status,
            kapasitas: Number(kelas_kuliah.kapasitas),
            terisi: Number(kelas_kuliah.terisi ?? 0),
            sisa_kapasitas: Number(kelas_kuliah.kapasitas) - Number(kelas_kuliah.terisi ?? 0),
            jadwal: formatJadwal(kelas_kuliah.kelas_kuliah_jadwal[0]),
            dosen: kelas_kuliah.kelas_kuliah_dosen_pengajar.map((item) => item.nama_dosen_pengajar).filter(Boolean),
         }));
      },
   });

export const getDaftarKelasService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) {
      return sendError(reply, 401, "Sesi login tidak valid");
   }

   const [riwayatPendidikan, periode] = await Promise.all([getRiwayatPendidikanRepository(prisma, nim), getPeriodeAktif(prisma)]);

   if (!riwayatPendidikan) {
      return sendError(reply, 404, "Data tidak ditemukan");
   }

   const idPeriode = Number(periode?.id_periode ?? 0);

   if (!idPeriode || !riwayatPendidikan.id_tahun_kurikulum) {
      return reply.send({ success: true, data: [] });
   }

   const [daftarKelas, terambil] = await Promise.all([
      getDaftarKelasBersama(prisma, {
         id_program_studi: riwayatPendidikan.id_prodi,
         id_tahun_kurikulum: riwayatPendidikan.id_tahun_kurikulum,
         id_sistem_kuliah: riwayatPendidikan.id_sistem_kuliah,
         id_periode: idPeriode,
      }),
      getMatakuliahTerambilRepository(prisma, riwayatPendidikan.id, idPeriode),
   ]);

   // Penyaringan per mahasiswa dilakukan di memori: mata kuliah yang sudah diambil dan kelas yang penuh.
   const idMatakuliahTerambil = new Set(terambil.map((item) => item.kelas_kuliah.id_matakuliah));
   const data = daftarKelas.filter((item) => item.sisa_kapasitas > 0 && !idMatakuliahTerambil.has(item.matakuliah.id));

   return reply.send({
      success: true,
      data,
   });
};

// ---------------------------------------------------------------------------
// POST /akademik/pengisian-krs
// ---------------------------------------------------------------------------

export const tambahKelasService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) {
      return sendError(reply, 401, "Sesi login tidak valid");
   }

   const body = request.body as { id_kelas_kuliah: string[] };
   const idKelasKuliah = [...new Set(body.id_kelas_kuliah)];

   // 1. Konteks: mahasiswa, periode aktif, status semester, status KRS
   const konteks = await getKonteks(prisma, nim);

   if (!konteks) {
      return sendError(reply, 404, "Data tidak ditemukan");
   }

   const { riwayatPendidikan, idPeriode, statusSemester } = konteks;
   const krs = idPeriode ? await getKrsRepository(prisma, riwayatPendidikan.id, idPeriode) : null;
   const alasan = getAlasanTidakBisaDiubah(konteks, krs);

   if (alasan || !statusSemester) {
      return sendError(reply, 400, alasan ?? "Status semester tidak ditemukan.");
   }

   const kelasTersimpan = krs?.krs_detail ?? [];

   // 2. Kelas kuliah harus ada
   const kelasKuliah = await getKelasKuliahRepository(prisma, idKelasKuliah);

   if (kelasKuliah.length !== idKelasKuliah.length) {
      return sendError(reply, 400, "Beberapa kelas kuliah tidak ditemukan.");
   }

   // 3. Kesesuaian dengan data akademik mahasiswa
   const kelasTidakSesuai = kelasKuliah.filter(
      (kelas) =>
         Number(kelas.id_periode) !== idPeriode ||
         kelas.id_tahun_kurikulum !== riwayatPendidikan.id_tahun_kurikulum ||
         (riwayatPendidikan.id_sistem_kuliah !== null && kelas.id_sistem_kuliah !== riwayatPendidikan.id_sistem_kuliah) ||
         !kelas.sebaran_kelas.some((sebaran) => sebaran.id_program_studi === riwayatPendidikan.id_prodi),
   );

   if (kelasTidakSesuai.length > 0) {
      return sendError(
         reply,
         400,
         `Kelas ${kelasTidakSesuai.map((kelas) => kelas.matakuliah.nama).join(", ")} tidak sesuai dengan data akademik Anda.`,
      );
   }

   // 4. Kapasitas (pengecekan awal; penjaga sebenarnya ada di transaksi)
   const kelasPenuh = kelasKuliah.filter((kelas) => Number(kelas.terisi ?? 0) >= Number(kelas.kapasitas));

   if (kelasPenuh.length > 0) {
      return sendError(reply, 400, `Kelas ${kelasPenuh.map((kelas) => kelas.matakuliah.nama).join(", ")} sudah penuh.`);
   }

   // 5. Kelas sudah terdaftar dan mata kuliah ganda (di antara pilihan baru maupun dengan KRS tersimpan)
   const idKelasTersimpan = new Set(kelasTersimpan.map((item) => item.kelas_kuliah.id));

   if (kelasKuliah.some((kelas) => idKelasTersimpan.has(kelas.id))) {
      return sendError(reply, 400, "Beberapa kelas sudah terdaftar pada KRS Anda.");
   }

   const idMatakuliahTersimpan = new Set(kelasTersimpan.map((item) => item.kelas_kuliah.matakuliah.id));
   const idMatakuliahBaru = kelasKuliah.map((kelas) => kelas.matakuliah.id);
   const matakuliahGanda = kelasKuliah.filter(
      (kelas, index) => idMatakuliahTersimpan.has(kelas.matakuliah.id) || idMatakuliahBaru.indexOf(kelas.matakuliah.id) !== index,
   );

   if (matakuliahGanda.length > 0) {
      return sendError(
         reply,
         400,
         `Mata kuliah ${matakuliahGanda.map((kelas) => kelas.matakuliah.nama).join(", ")} sudah ada di KRS Anda.`,
      );
   }

   // 6. Bentrok jadwal: pilihan baru vs KRS tersimpan, dan antar pilihan baru
   for (const kelas of kelasKuliah) {
      const bentrok = kelasTersimpan.find((item) => isKelasBentrok(kelas.kelas_kuliah_jadwal, item.kelas_kuliah.kelas_kuliah_jadwal));

      if (bentrok) {
         return sendError(reply, 400, `Jadwal ${kelas.matakuliah.nama} bentrok dengan ${bentrok.kelas_kuliah.matakuliah.nama}.`);
      }
   }

   for (let i = 0; i < kelasKuliah.length; i++) {
      for (let j = i + 1; j < kelasKuliah.length; j++) {
         if (isKelasBentrok(kelasKuliah[i].kelas_kuliah_jadwal, kelasKuliah[j].kelas_kuliah_jadwal)) {
            return sendError(reply, 400, `Jadwal ${kelasKuliah[i].matakuliah.nama} bentrok dengan ${kelasKuliah[j].matakuliah.nama}.`);
         }
      }
   }

   // 7. Batas SKS dihitung dari SKS tersimpan + SKS baru
   const batasSks = Number(statusSemester.sks_semester);
   const sksTersimpan = hitungSks(kelasTersimpan.map((item) => item.kelas_kuliah.matakuliah.sks));
   const sksBaru = hitungSks(kelasKuliah.map((kelas) => kelas.matakuliah.sks));

   if (sksTersimpan + sksBaru > batasSks) {
      return sendError(
         reply,
         400,
         `Total SKS (${sksTersimpan} tersimpan + ${sksBaru} baru = ${sksTersimpan + sksBaru}) melebihi batas ${batasSks} SKS.`,
      );
   }

   // 8. Simpan
   try {
      await tambahKelasRepository(prisma, {
         id_riwayat_pendidikan: riwayatPendidikan.id,
         id_periode: idPeriode,
         id_kelas_kuliah: idKelasKuliah,
         username: nim,
      });
   } catch (error) {
      if (error instanceof KapasitasKelasPenuhError) {
         return sendError(reply, 400, "Kapasitas kelas sudah penuh. Silakan pilih kelas lain.");
      }

      if (error instanceof KrsTidakDapatDiubahError) {
         return sendError(reply, 400, "KRS sudah diajukan dan tidak dapat diubah lagi.");
      }

      throw error;
   }

   await forgetCacheKrs(nim);

   return reply.send({
      success: true,
      message: "Kelas berhasil ditambahkan ke KRS.",
   });
};

// ---------------------------------------------------------------------------
// DELETE /akademik/pengisian-krs/:id_krs_detail
// ---------------------------------------------------------------------------

export const hapusKelasService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) {
      return sendError(reply, 401, "Sesi login tidak valid");
   }

   const params = request.params as { id_krs_detail: string };

   const riwayatPendidikan = await getRiwayatPendidikanRepository(prisma, nim);

   if (!riwayatPendidikan) {
      return sendError(reply, 404, "Data tidak ditemukan");
   }

   // Kepemilikan: hanya krs_detail milik mahasiswa yang login yang dapat ditemukan.
   const [krsDetail, periode] = await Promise.all([
      getKrsDetailMilikMahasiswaRepository(prisma, params.id_krs_detail, riwayatPendidikan.id),
      getPeriodeAktif(prisma),
   ]);

   if (!krsDetail) {
      return sendError(reply, 404, "Kelas tidak ditemukan pada KRS Anda.");
   }

   if (!periode || Number(krsDetail.krs.id_periode) !== Number(periode.id_periode)) {
      return sendError(reply, 400, "Hanya KRS pada periode aktif yang dapat diubah.");
   }

   if (krsDetail.krs.status !== "DRAFT") {
      return sendError(reply, 400, "KRS sudah diajukan dan tidak dapat diubah lagi.");
   }

   await hapusKelasRepository(prisma, {
      id_krs_detail: krsDetail.id,
      id_kelas_kuliah: krsDetail.id_kelas_kuliah,
   });

   await forgetCacheKrs(nim);

   return reply.send({
      success: true,
      message: "Kelas berhasil dihapus dari KRS.",
   });
};

// ---------------------------------------------------------------------------
// PUT /akademik/pengisian-krs/ajukan
// ---------------------------------------------------------------------------

export const ajukanKrsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const nim = request.user?.preferred_username;

   if (!nim) {
      return sendError(reply, 401, "Sesi login tidak valid");
   }

   const konteks = await getKonteks(prisma, nim);

   if (!konteks) {
      return sendError(reply, 404, "Data tidak ditemukan");
   }

   const krs = konteks.idPeriode ? await getKrsRepository(prisma, konteks.riwayatPendidikan.id, konteks.idPeriode) : null;
   const alasan = getAlasanTidakBisaDiubah(konteks, krs);

   if (alasan) {
      return sendError(reply, 400, alasan);
   }

   if (!krs || krs.krs_detail.length === 0) {
      return sendError(reply, 400, "Pilih minimal satu kelas sebelum mengajukan KRS.");
   }

   const updated = await ajukanKrsRepository(prisma, { id_krs: krs.id, username: nim });

   if (updated === 0) {
      return sendError(reply, 400, "KRS sudah diajukan dan tidak dapat diubah lagi.");
   }

   await forgetCacheKrs(nim);

   return reply.send({
      success: true,
      message: "KRS berhasil diajukan.",
   });
};
