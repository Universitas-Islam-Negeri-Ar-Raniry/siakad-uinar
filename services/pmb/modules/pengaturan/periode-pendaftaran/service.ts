import { FastifyReply, FastifyRequest } from "fastify";
import { perubahanProdiTerkunci, prefixBentrok } from "../../daftar-ulang/aturan";
import {
   kuesionerDijawabDiPeriode,
   periodePunyaDaftarUlang,
   PESAN_KUESIONER_DIJAWAB,
   prodiDirujukDaftarUlang,
} from "../../daftar-ulang/guard";
import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { querystring } from "../../../common/schema";
import { forgetByPattern, forgetByRequest, remember } from "../../../helpers/redis/cache";
import { DateHelper } from "../../../helpers/date";
import { bolehUbahTanggalPengumuman, persentaseLebihDuaDesimal, POLA_CACHE_REKOMENDASI, totalBobot } from "../../kelulusan/aturan";
import { alasanTolakUbahKhususKlaim } from "../../klaim-nasional/aturan";
import { hariIniLokal } from "../../kelulusan/repository";
import { buildCacheKey, buildCachePattern } from "../../../helpers/redis/cache-key";
import { PeriodePendaftaranPayload } from "../../../../types/periode_pendaftaran";
import { IyaTidak } from "../../../../types/iya_tidak";
import { validasiBatasPerbaikan } from "../../pendaftar/verifikasi-berkas";
import {
   createManyJenisProgramRepository,
   isJenisProgramTerdaftarRepository,
   createManyProgramStudiPendaftaranRepository,
   deleteProgramStudiPendaftaranRepository,
   getAllProgramStudiPendaftaranRepository,
   getDetailProgramStudiPendaftaranRepository,
   getIdProgramStudiOfPendaftaranRepository,
   isProgramStudiJenjangSesuaiRepository,
   isProgramStudiTerdaftarRepository,
   updateProgramStudiPendaftaranRepository,
   type ProgramStudiPendaftaranDataPayload,
   createManyTarifFormulirRepository,
   isTarifFormulirExistsRepository,
   deleteTarifFormulirRepository,
   getAllTarifFormulirRepository,
   getDetailTarifFormulirRepository,
   isJenisProgramInPeriodeRepository,
   updateTarifFormulirRepository,
   type TarifFormulirDataPayload,
   createRepository,
   deleteJenisProgramRepository,
   deleteRepository,
   getAllJenisProgramRepository,
   getAllRepository,
   getDetailJenisProgramRepository,
   getDetailRepository,
   getFormOptionsRepository,
   updateJenisProgramRepository,
   updateRepository,
   type JenisProgramInput,
   type JenisProgramPeriodePendaftaranDataPayload,
   type PeriodePendaftaranDataPayload,
   type RelasiInput,
   createManySeleksiPendaftaranRepository,
   deleteSeleksiPendaftaranRepository,
   getAllSeleksiPendaftaranRepository,
   getDetailSeleksiPendaftaranRepository,
   getSeleksiPendaftaranLainRepository,
   updateSeleksiPendaftaranRepository,
   type SeleksiPendaftaranDataPayload,
   createManyJadwalSeleksiPendaftaranRepository,
   deleteJadwalSeleksiPendaftaranRepository,
   getPengaturanNimRepository,
   getAllJadwalSeleksiPendaftaranRepository,
   getDetailJadwalSeleksiPendaftaranRepository,
   getReferensiJadwalSeleksiRepository,
   jumlahPesertaJadwalRepository,
   PESAN_JADWAL_PUNYA_PESERTA,
   updateJadwalSeleksiPendaftaranRepository,
   type JadwalSeleksiPendaftaranDataPayload,
   createManyKomposisiSeleksiPendaftaranRepository,
   deleteKomposisiSeleksiPendaftaranRepository,
   getAllKomposisiSeleksiPendaftaranRepository,
   getDetailKomposisiSeleksiPendaftaranRepository,
   isKomposisiSeleksiPendaftaranExistsRepository,
   syncKelompokKomposisiSeleksiPendaftaranRepository,
   type KomposisiSeleksiPendaftaranDataPayload,
   createManySyaratPendaftaranRepository,
   deleteSyaratPendaftaranRepository,
   getAllSyaratPendaftaranRepository,
   getDetailSyaratPendaftaranRepository,
   isSyaratPendaftaranExistsRepository,
   jumlahBerkasSyaratPendaftaranRepository,
   updateSyaratPendaftaranRepository,
   type SyaratPendaftaranDataPayload,
   createManyKuesionerPendaftaranRepository,
   deleteKuesionerPendaftaranRepository,
   getAllKuesionerPendaftaranRepository,
   getDetailKuesionerPendaftaranRepository,
   isKuesionerPendaftaranExistsRepository,
   updateKuesionerPendaftaranRepository,
   type KuesionerPendaftaranDataPayload,
} from "./repository";
import { pesanTolakHapusSyarat } from "../syarat-seleksi/aturan";

type TanggalField =
   "tanggal_mulai" | "tanggal_berakhir" | "tanggal_akhir_finalisasi" | "tanggal_awal_daftar_ulang" | "tanggal_akhir_daftar_ulang";

/** Body request: kolom tanggal dikirim sebagai string `YYYY-MM-DD`. */
type PeriodePendaftaranBody = Omit<
   PeriodePendaftaranPayload,
   TanggalField | "tanggal_akhir_perbaikan_berkas" | "tanggal_pengumuman" | "create_at" | "update_at" | "user_modified" | "khusus_klaim"
> &
   Record<TanggalField, string> & {
      tanggal_akhir_perbaikan_berkas?: string | null;
      tanggal_pengumuman?: string | null;
      jenis_program?: JenisProgramInput[];
      khusus_klaim?: IyaTidak;
   };

const toRelasi = (body: PeriodePendaftaranBody): RelasiInput => ({
   jenisProgram: (body.jenis_program ?? []).map((item) => ({
      id_jenis_program: item.id_jenis_program,
      jumlah_pilihan: Number(item.jumlah_pilihan),
      jumlah_pilihan_wajib: Number(item.jumlah_pilihan_wajib),
   })),
});

/** Tandai baris yang nilai kuncinya sudah muncul di baris sebelumnya. */
const checkDuplicate = <T>(errors: Record<string, string>, items: T[], field: keyof T & string, prefix: string, message: string) => {
   const seen = new Set<unknown>();
   items.forEach((item, index) => {
      if (seen.has(item[field])) errors[`${prefix}[${index}].${field}`] = message;
      seen.add(item[field]);
   });
};

export const toPayload = (body: PeriodePendaftaranBody, username: string | undefined): PeriodePendaftaranDataPayload => ({
   id_periode: Number(body.id_periode),
   id_gelombang: body.id_gelombang,
   id_jalur_pendaftaran: Number(body.id_jalur_pendaftaran),
   id_sistem_kuliah: body.id_sistem_kuliah,
   id_tingkat_pend: body.id_tingkat_pend,
   status: body.status,
   proses_seleksi: body.proses_seleksi,
   tanggal_mulai: new Date(body.tanggal_mulai),
   tanggal_berakhir: new Date(body.tanggal_berakhir),
   tanggal_akhir_finalisasi: new Date(body.tanggal_akhir_finalisasi),
   tanggal_awal_daftar_ulang: new Date(body.tanggal_awal_daftar_ulang),
   tanggal_akhir_daftar_ulang: new Date(body.tanggal_akhir_daftar_ulang),
   tanggal_akhir_perbaikan_berkas: body.tanggal_akhir_perbaikan_berkas ? new Date(body.tanggal_akhir_perbaikan_berkas) : null,
   tanggal_pengumuman: body.tanggal_pengumuman ? new Date(body.tanggal_pengumuman) : null,
   buka_kip_kuliah: body.buka_kip_kuliah,
   buka_beasiswa: body.buka_beasiswa,
   buka_konsentrasi: body.buka_konsentrasi,
   periode_pembayaran: body.periode_pembayaran,
   berbayar: body.berbayar ?? null,
   khusus_klaim: body.khusus_klaim,
   konsentrasi: body.konsentrasi ?? null,
   penilaian_rapor: body.penilaian_rapor ?? null,
   prefik_kode_pendaftar: body.prefik_kode_pendaftar?.trim() || null,
   jumlah_kode_pendaftar: body.jumlah_kode_pendaftar == null ? null : Number(body.jumlah_kode_pendaftar),
   user_modified: username,
});

/**
 * Validasi urutan rentang tanggal (format `YYYY-MM-DD` aman dibandingkan sebagai string)
 * dan daftar relasi (tidak boleh ganda; pilihan wajib jenis program tidak melebihi jumlah pilihan).
 */
const validateBody = (body: PeriodePendaftaranBody): Record<string, string> => {
   const errors: Record<string, string> = { ...validasiBatasPerbaikan(body) };

   if (body.tanggal_berakhir < body.tanggal_mulai) {
      errors.tanggal_berakhir = "Tanggal berakhir tidak boleh sebelum tanggal mulai.";
   }

   if (body.tanggal_pengumuman && body.tanggal_pengumuman < body.tanggal_akhir_finalisasi) {
      errors.tanggal_pengumuman = "Tanggal pengumuman tidak boleh sebelum batas finalisasi.";
   }

   if (body.tanggal_akhir_daftar_ulang < body.tanggal_awal_daftar_ulang) {
      errors.tanggal_akhir_daftar_ulang = "Tanggal akhir daftar ulang tidak boleh sebelum tanggal awal daftar ulang.";
   }

   checkDuplicate(errors, body.jenis_program ?? [], "id_jenis_program", "jenis_program", "Jenis program sudah dipilih.");

   (body.jenis_program ?? []).forEach((item, index) => {
      if (Number(item.jumlah_pilihan_wajib) > Number(item.jumlah_pilihan)) {
         errors[`jenis_program[${index}].jumlah_pilihan_wajib`] = "Pilihan wajib tidak boleh melebihi jumlah pilihan.";
      }
   });

   return errors;
};

/** P2025: baris yang akan diubah/dihapus tidak ditemukan. */
const isNotFound = (error: unknown) => error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025";

const periodePendaftaranNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data periode pendaftaran tidak ditemukan.",
   });

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring;

   const take = Number(query.limit) || 25;
   const filter = {
      take,
      skip: take * (Number(query.page) || 0),
      search: query.search?.trim() || undefined,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as PeriodePendaftaranBody;

   const errors = validateBody(body);
   if (Object.keys(errors).length > 0) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors,
      });
   }

   const created = await createRepository(prisma, toPayload(body, request.user?.preferred_username), toRelasi(body));

   await forgetByRequest(request);
   await forgetSeleksiPendaftaranCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
      data: { id: created.id },
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_periode_pendaftaran: string };
   const body = request.body as PeriodePendaftaranBody;

   const errors = validateBody(body);
   if (Object.keys(errors).length > 0) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors,
      });
   }

   // Hasil yang sudah diumumkan tidak boleh hilang lagi karena tanggal pengumuman digeser atau dikosongkan.
   const lama = await prisma.periode_pendaftaran.findUnique({
      where: { id: params.id_periode_pendaftaran },
      select: {
         tanggal_pengumuman: true,
         khusus_klaim: true,
         _count: { select: { pendaftar: true, peserta_lulus_nasional: true } },
         jenis_program_periode_pendaftaran: { where: { kelulusan_ditetapkan_pada: { not: null } }, select: { id: true } },
      },
   });
   if (
      lama &&
      !bolehUbahTanggalPengumuman({
         lama: DateHelper.toISODate(lama.tanggal_pengumuman),
         baru: body.tanggal_pengumuman || null,
         ditetapkan: lama.jenis_program_periode_pendaftaran.length > 0,
         hari: hariIniLokal(),
      })
   ) {
      return reply.status(409).send({
         success: false,
         message: "Tanggal pengumuman tidak dapat diubah karena hasil kelulusan sudah diumumkan.",
         errors: { tanggal_pengumuman: "Hasil kelulusan sudah diumumkan; tanggal tidak dapat diubah." },
      });
   }

   // Mengubah status khusus klaim membuat pendaftar yang ada terjebak di antara dua alur.
   const tolakKlaim = lama
      ? alasanTolakUbahKhususKlaim({
           lama: lama.khusus_klaim,
           baru: body.khusus_klaim,
           jumlahPendaftar: lama._count.pendaftar,
           jumlahPesertaNasional: lama._count.peserta_lulus_nasional,
        })
      : null;
   if (tolakKlaim) {
      return reply.status(409).send({
         success: false,
         message: tolakKlaim,
         errors: {
            khusus_klaim: "Periode sudah memiliki pendaftar atau data peserta lulus nasional; status khusus klaim tidak dapat diubah.",
         },
      });
   }

   try {
      await updateRepository(prisma, params.id_periode_pendaftaran, toPayload(body, request.user?.preferred_username), toRelasi(body));
   } catch (error) {
      if (isNotFound(error)) return periodePendaftaranNotFound(reply);

      // Jenis program yang dihapus dari daftar masih dirujuk tarif formulir, program studi, komposisi seleksi, atau jadwal seleksi.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
         return reply.status(409).send({
            success: false,
            message:
               "Jenis program yang sudah memiliki tarif formulir, program studi, komposisi seleksi, atau jadwal seleksi tidak dapat dihapus. Hapus data tersebut terlebih dahulu.",
         });
      }

      throw error;
   }

   await forgetByRequest(request, true);
   await forgetProgramStudiCache(request);
   await forgetSeleksiPendaftaranCache(request);
   await forgetSyaratSeleksiCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_periode_pendaftaran: string };

   if (await jumlahPesertaJadwalRepository(prisma, { id_periode_pendaftaran: params.id_periode_pendaftaran })) {
      return reply.status(409).send({ success: false, message: PESAN_JADWAL_PUNYA_PESERTA });
   }
   if (await periodePunyaDaftarUlang(prisma, params.id_periode_pendaftaran)) {
      return reply.status(409).send({ success: false, message: "Periode sudah memiliki data daftar ulang dan tidak dapat dihapus." });
   }

   try {
      await deleteRepository(prisma, params.id_periode_pendaftaran);
   } catch (error) {
      if (isNotFound(error)) return periodePendaftaranNotFound(reply);

      throw error;
   }

   await forgetByRequest(request, true);
   await forgetProgramStudiCache(request);
   await forgetSeleksiPendaftaranCache(request);
   await forgetSyaratSeleksiCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_periode_pendaftaran: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_periode_pendaftaran),
   });

   if (!data) return periodePendaftaranNotFound(reply);

   return reply.send({
      success: true,
      data,
   });
};

export const getFormOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getFormOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

type JenisProgramPeriodePendaftaranBody = JenisProgramInput & { id_periode_pendaftaran: string };

type JenisProgramQuery = { id_periode_pendaftaran: string; search?: string };

const toJenisProgramPayload = (
   body: JenisProgramPeriodePendaftaranBody,
   username: string | undefined,
): JenisProgramPeriodePendaftaranDataPayload => ({
   id_periode_pendaftaran: body.id_periode_pendaftaran,
   id_jenis_program: body.id_jenis_program,
   jumlah_pilihan: Number(body.jumlah_pilihan),
   jumlah_pilihan_wajib: Number(body.jumlah_pilihan_wajib),
   user_modified: username,
});

const validateJenisProgramBody = (body: JenisProgramPeriodePendaftaranBody): Record<string, string> => {
   const errors: Record<string, string> = {};

   if (Number(body.jumlah_pilihan_wajib) > Number(body.jumlah_pilihan)) {
      errors.jumlah_pilihan_wajib = "Pilihan wajib tidak boleh melebihi jumlah pilihan.";
   }

   return errors;
};

const jenisProgramNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data jenis program periode pendaftaran tidak ditemukan.",
   });

/**
 * Pelanggaran unique (P2002) dan foreign key (P2003) dikembalikan sebagai respons 409.
 * Error lain dilempar ulang ke error handler global.
 */
const handleJenisProgramConflict = (error: unknown, reply: FastifyReply) => {
   if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
         return reply.status(409).send({
            success: false,
            message: "Jenis program sudah terdaftar pada periode pendaftaran ini.",
         });
      }

      if (error.code === "P2003") {
         return reply.status(409).send({
            success: false,
            message: "Periode pendaftaran atau jenis program yang dipilih tidak ditemukan.",
         });
      }
   }

   throw error;
};

/**
 * Data turunan (jenis program, tarif formulir, program studi, seleksi, komposisi seleksi, syarat pendaftaran, kuesioner) ikut tampil di list dan detail periode pendaftaran,
 * jadi cache yang dihapus adalah seluruh cache GET di bawah `/periode-pendaftaran`.
 */
const forgetPeriodePendaftaranCache = async (request: FastifyRequest) => {
   const pattern = buildCachePattern(request).replace(
      /\/(jenis-program|tarif-formulir|program-studi|seleksi-pendaftaran|jadwal-seleksi|komposisi-seleksi|syarat-pendaftaran|kuesioner).*$/,
      "",
   );

   // Kuota, prodi, dan tahapan periode menentukan saran di halaman rekomendasi prodi.
   await forgetByPattern(POLA_CACHE_REKOMENDASI);
   return await forgetByPattern(`${pattern}*`);
};

/**
 * Modul `/pengaturan/program-studi` menampilkan program studi beserta data periodenya, dan `form-options`-nya
 * berisi periode yang sudah punya program studi. Cache GET modul itu dihapus setiap kali data tersebut berubah.
 */
const forgetProgramStudiCache = async (request: FastifyRequest) => {
   const pattern = buildCachePattern(request).replace(/\/periode-pendaftaran.*$/, "/program-studi");

   return await forgetByPattern(`${pattern}*`);
};

/** Modul `/pengaturan/syarat-seleksi` menampilkan syarat pendaftaran lintas periode; cache GET-nya ikut dihapus. */
const forgetSyaratSeleksiCache = async (request: FastifyRequest) => {
   const pattern = buildCachePattern(request).replace(/\/periode-pendaftaran.*$/, "/syarat-seleksi");

   return await forgetByPattern(`${pattern}*`);
};

/**
 * Modul `/pengaturan/seleksi-pendaftaran` dan `/pengaturan/jadwal-seleksi` menampilkan jadwal seleksi beserta tahapan dan data periodenya,
 * jadi cache GET kedua modul itu ikut dihapus.
 */
const forgetSeleksiPendaftaranCache = async (request: FastifyRequest) => {
   const pattern = buildCachePattern(request);

   await Promise.all(
      ["/seleksi-pendaftaran", "/jadwal-seleksi"].map(
         async (prefix) => await forgetByPattern(`${pattern.replace(/\/periode-pendaftaran.*$/, prefix)}*`),
      ),
   );
};

export const getAllJenisProgramService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as JenisProgramQuery;

   const filter = {
      id_periode_pendaftaran: query.id_periode_pendaftaran,
      search: query.search?.trim() || undefined,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllJenisProgramRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailJenisProgramService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jenis_program_periode_pendaftaran: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailJenisProgramRepository(prisma, params.id_jenis_program_periode_pendaftaran),
   });

   if (!data) return jenisProgramNotFound(reply);

   return reply.send({
      success: true,
      data,
   });
};

type JenisProgramBulkBody = {
   id_periode_pendaftaran: string;
   jenis_program: JenisProgramInput[];
};

/**
 * Validasi tambah banyak jenis program: pilihan wajib tidak melebihi jumlah pilihan, jenis program belum
 * terdaftar, dan tidak dikirim dua kali. Error memakai key `jenis_program.<index>.<kolom>` agar tampil pada
 * baris form yang sesuai.
 */
const validateJenisProgramBulkBody = async (prisma: PrismaClient, body: JenisProgramBulkBody) => {
   const errors: Record<string, string> = {};
   const seen = new Set<string>();

   for (const [index, item] of body.jenis_program.entries()) {
      const key = (kolom: string) => `jenis_program.${index}.${kolom}`;

      if (Number(item.jumlah_pilihan_wajib) > Number(item.jumlah_pilihan)) {
         errors[key("jumlah_pilihan_wajib")] = "Pilihan wajib tidak boleh melebihi jumlah pilihan.";
      }

      if (seen.has(item.id_jenis_program)) {
         errors[key("id_jenis_program")] = "Jenis program dipilih lebih dari sekali.";
         continue;
      }
      seen.add(item.id_jenis_program);

      if (await isJenisProgramTerdaftarRepository(prisma, body.id_periode_pendaftaran, item.id_jenis_program)) {
         errors[key("id_jenis_program")] = "Jenis program sudah terdaftar pada periode pendaftaran ini.";
      }
   }

   return errors;
};

export const createJenisProgramService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as JenisProgramBulkBody;

   const errors = await validateJenisProgramBulkBody(prisma, body);
   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   const username = request.user?.preferred_username;
   const payloads = body.jenis_program.map((item) =>
      toJenisProgramPayload({ ...item, id_periode_pendaftaran: body.id_periode_pendaftaran }, username),
   );

   try {
      await createManyJenisProgramRepository(prisma, payloads);
   } catch (error) {
      return handleJenisProgramConflict(error, reply);
   }

   await forgetPeriodePendaftaranCache(request);
   await forgetSeleksiPendaftaranCache(request);

   return reply.send({
      success: true,
      message: `${payloads.length} jenis program berhasil ditambahkan.`,
   });
};

export const updateJenisProgramService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jenis_program_periode_pendaftaran: string };
   const body = request.body as JenisProgramPeriodePendaftaranBody;

   const errors = validateJenisProgramBody(body);
   if (Object.keys(errors).length > 0) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors,
      });
   }

   let updated: number;

   try {
      updated = await updateJenisProgramRepository(
         prisma,
         params.id_jenis_program_periode_pendaftaran,
         toJenisProgramPayload(body, request.user?.preferred_username),
      );
   } catch (error) {
      return handleJenisProgramConflict(error, reply);
   }

   if (updated === 0) return jenisProgramNotFound(reply);

   await forgetPeriodePendaftaranCache(request);
   await forgetSeleksiPendaftaranCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteJenisProgramService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jenis_program_periode_pendaftaran: string };

   let deleted: number;

   try {
      deleted = await deleteJenisProgramRepository(prisma, params.id_jenis_program_periode_pendaftaran);
   } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
         return reply.status(409).send({
            success: false,
            message:
               "Jenis program sudah memiliki tarif formulir, program studi, komposisi seleksi, atau jadwal seleksi sehingga tidak dapat dihapus. Hapus data tersebut terlebih dahulu.",
         });
      }

      throw error;
   }

   if (deleted === 0) return jenisProgramNotFound(reply);

   await forgetPeriodePendaftaranCache(request);
   await forgetSeleksiPendaftaranCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

type TarifFormulirBody = {
   id_periode_pendaftaran: string;
   id_jenis_program_periode_pendaftaran: string;
   nominal: number;
   tanggal_akhir: string;
};

const toTarifFormulirPayload = (body: TarifFormulirBody, username: string | undefined): TarifFormulirDataPayload => ({
   id_periode_pendaftaran: body.id_periode_pendaftaran,
   id_jenis_program_periode_pendaftaran: body.id_jenis_program_periode_pendaftaran,
   nominal: Number(body.nominal),
   tanggal_akhir: new Date(body.tanggal_akhir),
   user_modified: username,
});

const validateTarifFormulirBody = async (prisma: PrismaClient, body: TarifFormulirBody): Promise<Record<string, string>> => {
   const errors: Record<string, string> = {};

   const valid = await isJenisProgramInPeriodeRepository(prisma, body.id_jenis_program_periode_pendaftaran, body.id_periode_pendaftaran);
   if (!valid) {
      errors.id_jenis_program_periode_pendaftaran = "Jenis program tidak terdaftar pada periode pendaftaran ini.";
   }

   return errors;
};

const tarifFormulirNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data tarif formulir tidak ditemukan.",
   });

/**
 * Pelanggaran unique (P2002) dan foreign key (P2003) dikembalikan sebagai respons 409.
 * Error lain dilempar ulang ke error handler global.
 */
const handleTarifFormulirConflict = (error: unknown, reply: FastifyReply) => {
   if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
         return reply.status(409).send({
            success: false,
            message: "Jenis program ini sudah memiliki tarif formulir pada periode pendaftaran ini.",
         });
      }

      if (error.code === "P2003") {
         return reply.status(409).send({
            success: false,
            message: "Periode pendaftaran atau jenis program yang dipilih tidak ditemukan.",
         });
      }
   }

   throw error;
};

export const getAllTarifFormulirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_periode_pendaftaran: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllTarifFormulirRepository(prisma, { id_periode_pendaftaran: query.id_periode_pendaftaran }),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailTarifFormulirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_tarif_formulir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailTarifFormulirRepository(prisma, params.id_tarif_formulir),
   });

   if (!data) return tarifFormulirNotFound(reply);

   return reply.send({
      success: true,
      data,
   });
};

type TarifFormulirBulkBody = {
   id_periode_pendaftaran: string;
   tarif_formulir: Array<Omit<TarifFormulirBody, "id_periode_pendaftaran">>;
};

/**
 * Validasi tambah tarif beberapa jenis program: jenis program harus milik periode, belum punya tarif, dan
 * tidak dikirim dua kali. Error memakai key `tarif_formulir.<index>.id_jenis_program_periode_pendaftaran`
 * agar tampil pada baris form yang sesuai.
 */
const validateTarifFormulirBulkBody = async (prisma: PrismaClient, body: TarifFormulirBulkBody) => {
   const errors: Record<string, string> = {};
   const seen = new Set<string>();

   for (const [index, item] of body.tarif_formulir.entries()) {
      const key = `tarif_formulir.${index}.id_jenis_program_periode_pendaftaran`;
      const idJenisProgram = item.id_jenis_program_periode_pendaftaran;

      if (seen.has(idJenisProgram)) {
         errors[key] = "Jenis program dipilih lebih dari sekali.";
         continue;
      }
      seen.add(idJenisProgram);

      if (!(await isJenisProgramInPeriodeRepository(prisma, idJenisProgram, body.id_periode_pendaftaran))) {
         errors[key] = "Jenis program tidak terdaftar pada periode pendaftaran ini.";
         continue;
      }

      if (await isTarifFormulirExistsRepository(prisma, idJenisProgram)) {
         errors[key] = "Jenis program ini sudah memiliki tarif formulir.";
      }
   }

   return errors;
};

export const createTarifFormulirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as TarifFormulirBulkBody;

   const errors = await validateTarifFormulirBulkBody(prisma, body);
   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   const username = request.user?.preferred_username;
   const payloads = body.tarif_formulir.map((item) =>
      toTarifFormulirPayload({ ...item, id_periode_pendaftaran: body.id_periode_pendaftaran }, username),
   );

   try {
      await createManyTarifFormulirRepository(prisma, payloads);
   } catch (error) {
      return handleTarifFormulirConflict(error, reply);
   }

   await forgetPeriodePendaftaranCache(request);

   return reply.send({
      success: true,
      message: `${payloads.length} tarif formulir berhasil ditambahkan.`,
   });
};

export const updateTarifFormulirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_tarif_formulir: string };
   const body = request.body as TarifFormulirBody;

   const errors = await validateTarifFormulirBody(prisma, body);
   if (Object.keys(errors).length > 0) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors,
      });
   }

   let updated: number;

   try {
      updated = await updateTarifFormulirRepository(
         prisma,
         params.id_tarif_formulir,
         toTarifFormulirPayload(body, request.user?.preferred_username),
      );
   } catch (error) {
      return handleTarifFormulirConflict(error, reply);
   }

   if (updated === 0) return tarifFormulirNotFound(reply);

   await forgetPeriodePendaftaranCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteTarifFormulirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_tarif_formulir: string };

   const deleted = await deleteTarifFormulirRepository(prisma, params.id_tarif_formulir);

   if (deleted === 0) return tarifFormulirNotFound(reply);

   await forgetPeriodePendaftaranCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

type ProgramStudiPendaftaranBody = {
   id_periode_pendaftaran: string;
   id_jenis_program_periode_pendaftaran: string;
   id_program_studi: string;
   kuota?: number | null;
   prefix_nim: number;
   jumlah_urut_nim: number;
};

const toProgramStudiPendaftaranPayload = (
   body: ProgramStudiPendaftaranBody,
   username: string | undefined,
): ProgramStudiPendaftaranDataPayload => ({
   id_periode_pendaftaran: body.id_periode_pendaftaran,
   id_jenis_program_periode_pendaftaran: body.id_jenis_program_periode_pendaftaran,
   id_program_studi: body.id_program_studi,
   kuota: body.kuota == null ? null : Number(body.kuota),
   prefix_nim: Number(body.prefix_nim),
   jumlah_urut_nim: Number(body.jumlah_urut_nim),
   user_modified: username,
});

/**
 * Jenis program harus terdaftar pada periode yang sama, dan jenjang prodi harus sama dengan tingkat
 * pendidikan periode. Saat ubah data, prodi yang sudah tersimpan
 * (`currentIdProgramStudi`) tidak diperiksa ulang agar data lama tetap bisa diperbarui. Satu prodi hanya
 * boleh terdaftar sekali per jenis program pada periode yang sama (`currentId` = baris yang sedang diubah).
 */
const validateProgramStudiPendaftaranBody = async (
   prisma: PrismaClient,
   body: ProgramStudiPendaftaranBody,
   currentIdProgramStudi?: string | null,
   currentId?: string,
): Promise<Record<string, string>> => {
   const errors: Record<string, string> = {};
   const idProgramStudi = body.id_program_studi;

   const jenisProgramValid = await isJenisProgramInPeriodeRepository(
      prisma,
      body.id_jenis_program_periode_pendaftaran,
      body.id_periode_pendaftaran,
   );
   if (!jenisProgramValid) {
      errors.id_jenis_program_periode_pendaftaran = "Jenis program tidak terdaftar pada periode pendaftaran ini.";
   } else {
      const terdaftar = await isProgramStudiTerdaftarRepository(prisma, {
         id_periode_pendaftaran: body.id_periode_pendaftaran,
         id_jenis_program_periode_pendaftaran: body.id_jenis_program_periode_pendaftaran,
         id_program_studi: idProgramStudi,
         excludeId: currentId,
      });
      if (terdaftar) {
         errors.id_program_studi = "Program studi sudah terdaftar pada jenis program ini.";
      }
   }

   if (!errors.id_program_studi && idProgramStudi !== currentIdProgramStudi) {
      const sesuai = await isProgramStudiJenjangSesuaiRepository(prisma, idProgramStudi, body.id_periode_pendaftaran);
      if (!sesuai) {
         errors.id_program_studi = "Jenjang program studi tidak sesuai dengan tingkat pendidikan periode pendaftaran.";
      }
   }

   const bentrok = cariPrefixBentrok(
      { prefix: Number(body.prefix_nim), jumlah: Number(body.jumlah_urut_nim) },
      await getPengaturanNimRepository(prisma, currentId),
   );
   if (bentrok) errors.prefix_nim = pesanPrefixBentrok(bentrok);

   return errors;
};

type PengaturanNim = { prefix: number; jumlah: number };

const cariPrefixBentrok = (baru: PengaturanNim, ada: PengaturanNim[]) => ada.find((x) => prefixBentrok(baru, x));

/** Prefix yang tumpang tindih (mis. 26100 + 4 digit dan 261008 + 3 digit) bisa menerbitkan NIM yang sama. */
const pesanPrefixBentrok = (x: PengaturanNim) =>
   `Prefix NIM tumpang tindih dengan prefix ${x.prefix} (${x.jumlah} digit urut); NIM bisa kembar.`;

export const validationFailed = (reply: FastifyReply, errors: Record<string, string>) =>
   reply.status(400).send({
      success: false,
      message: "Validasi gagal",
      errors,
   });

const programStudiPendaftaranNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data program studi pendaftaran tidak ditemukan.",
   });

/**
 * Pelanggaran unique (P2002) dan foreign key (P2003) dikembalikan sebagai respons 409.
 * Error lain dilempar ulang ke error handler global.
 */
const handleProgramStudiPendaftaranConflict = (error: unknown, reply: FastifyReply) => {
   if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
         return reply.status(409).send({
            success: false,
            message: "Program studi dengan jenis program dan prefix NIM tersebut sudah terdaftar pada periode pendaftaran ini.",
         });
      }

      if (error.code === "P2003") {
         return reply.status(409).send({
            success: false,
            message: "Periode pendaftaran, jenis program, atau program studi yang dipilih tidak ditemukan.",
         });
      }
   }

   throw error;
};

export const getAllProgramStudiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_periode_pendaftaran: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllProgramStudiPendaftaranRepository(prisma, { id_periode_pendaftaran: query.id_periode_pendaftaran }),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailProgramStudiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_program_studi_pendaftaran: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailProgramStudiPendaftaranRepository(prisma, params.id_program_studi_pendaftaran),
   });

   if (!data) return programStudiPendaftaranNotFound(reply);

   return reply.send({
      success: true,
      data,
   });
};

type ProgramStudiPendaftaranBulkBody = {
   id_periode_pendaftaran: string;
   program_studi: Array<Omit<ProgramStudiPendaftaranBody, "id_periode_pendaftaran">>;
};

/**
 * Validasi tambah banyak prodi (boleh lintas jenis program): tiap item diperiksa dengan aturan yang sama
 * seperti tambah satu data. Error memakai key `program_studi.<index>.id_program_studi` agar tampil pada
 * baris form yang sesuai. Pasangan jenis program + prodi yang dikirim dua kali juga ditolak.
 */
const validateProgramStudiPendaftaranBulkBody = async (prisma: PrismaClient, body: ProgramStudiPendaftaranBulkBody) => {
   const errors: Record<string, string> = {};
   const jenisProgramValid = new Map<string, boolean>();
   const seen = new Set<string>();
   const pengaturanNim = await getPengaturanNimRepository(prisma);

   for (const [index, item] of body.program_studi.entries()) {
      const key = `program_studi.${index}.id_program_studi`;

      // Dibandingkan dengan yang tersimpan dan item kiriman sebelumnya.
      const nim = { prefix: Number(item.prefix_nim), jumlah: Number(item.jumlah_urut_nim) };
      const bentrok = cariPrefixBentrok(nim, pengaturanNim);
      if (bentrok) errors[`program_studi.${index}.prefix_nim`] = pesanPrefixBentrok(bentrok);
      pengaturanNim.push(nim);
      const idJenisProgram = item.id_jenis_program_periode_pendaftaran;
      const idProgramStudi = item.id_program_studi;

      if (!jenisProgramValid.has(idJenisProgram)) {
         jenisProgramValid.set(
            idJenisProgram,
            await isJenisProgramInPeriodeRepository(prisma, idJenisProgram, body.id_periode_pendaftaran),
         );
      }
      if (!jenisProgramValid.get(idJenisProgram)) {
         errors[key] = "Jenis program tidak terdaftar pada periode pendaftaran ini.";
         continue;
      }

      const pair = `${idJenisProgram}:${idProgramStudi}`;
      if (seen.has(pair)) {
         errors[key] = "Program studi dipilih lebih dari sekali pada jenis program yang sama.";
         continue;
      }
      seen.add(pair);

      const terdaftar = await isProgramStudiTerdaftarRepository(prisma, {
         id_periode_pendaftaran: body.id_periode_pendaftaran,
         id_jenis_program_periode_pendaftaran: idJenisProgram,
         id_program_studi: idProgramStudi,
      });
      if (terdaftar) {
         errors[key] = "Program studi sudah terdaftar pada jenis program ini.";
         continue;
      }

      const sesuai = await isProgramStudiJenjangSesuaiRepository(prisma, idProgramStudi, body.id_periode_pendaftaran);
      if (!sesuai) {
         errors[key] = "Jenjang program studi tidak sesuai dengan tingkat pendidikan periode pendaftaran.";
      }
   }

   return errors;
};

export const createProgramStudiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as ProgramStudiPendaftaranBulkBody;

   const errors = await validateProgramStudiPendaftaranBulkBody(prisma, body);
   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   const username = request.user?.preferred_username;
   const payloads = body.program_studi.map((item) =>
      toProgramStudiPendaftaranPayload({ ...item, id_periode_pendaftaran: body.id_periode_pendaftaran }, username),
   );

   try {
      await createManyProgramStudiPendaftaranRepository(prisma, payloads);
   } catch (error) {
      return handleProgramStudiPendaftaranConflict(error, reply);
   }

   await forgetPeriodePendaftaranCache(request);
   await forgetProgramStudiCache(request);

   return reply.send({
      success: true,
      message: `${payloads.length} program studi berhasil ditambahkan.`,
   });
};

export const updateProgramStudiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_program_studi_pendaftaran: string };
   const body = request.body as ProgramStudiPendaftaranBody;

   const currentIdProgramStudi = await getIdProgramStudiOfPendaftaranRepository(prisma, params.id_program_studi_pendaftaran);
   if (currentIdProgramStudi === null) return programStudiPendaftaranNotFound(reply);

   // Identitas baris dan prefix/jumlah urut NIM dikunci sejak ada konfirmasi daftar ulang agar urutan NIM satu prodi tidak terpecah.
   if (await prodiDirujukDaftarUlang(prisma, params.id_program_studi_pendaftaran)) {
      const lama = await prisma.program_studi_pendaftaran.findUnique({
         where: { id: params.id_program_studi_pendaftaran },
         select: {
            id_periode_pendaftaran: true,
            id_jenis_program_periode_pendaftaran: true,
            id_program_studi: true,
            prefix_nim: true,
            jumlah_urut_nim: true,
         },
      });
      if (
         lama &&
         perubahanProdiTerkunci({ ...lama, prefix_nim: Number(lama.prefix_nim), jumlah_urut_nim: Number(lama.jumlah_urut_nim) }, body)
      ) {
         return reply.status(409).send({
            success: false,
            message: "Program studi, prefix, dan jumlah urut NIM tidak dapat diubah karena sudah ada pendaftar yang daftar ulang.",
            errors: { prefix_nim: "Sudah dipakai daftar ulang." },
         });
      }
   }

   const errors = await validateProgramStudiPendaftaranBody(prisma, body, currentIdProgramStudi, params.id_program_studi_pendaftaran);
   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   let updated: number;

   try {
      updated = await updateProgramStudiPendaftaranRepository(
         prisma,
         params.id_program_studi_pendaftaran,
         toProgramStudiPendaftaranPayload(body, request.user?.preferred_username),
      );
   } catch (error) {
      return handleProgramStudiPendaftaranConflict(error, reply);
   }

   if (updated === 0) return programStudiPendaftaranNotFound(reply);

   await forgetPeriodePendaftaranCache(request);
   await forgetProgramStudiCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteProgramStudiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_program_studi_pendaftaran: string };

   if (await prodiDirujukDaftarUlang(prisma, params.id_program_studi_pendaftaran)) {
      return reply.status(409).send({ success: false, message: "Program studi sudah dipakai daftar ulang dan tidak dapat dihapus." });
   }

   const deleted = await deleteProgramStudiPendaftaranRepository(prisma, params.id_program_studi_pendaftaran);

   if (deleted === 0) return programStudiPendaftaranNotFound(reply);

   await forgetPeriodePendaftaranCache(request);
   await forgetProgramStudiCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export type SeleksiPendaftaranBody = {
   id_periode_pendaftaran: string;
   id_jenis_seleksi: string;
   urutan: number;
   persentase: number;
};

/** Jam `HH:mm[:ss]` menjadi detik `HH:mm:ss`, agar bisa dibandingkan sebagai string. */
const normalizeJam = (value: string) => (value.length === 5 ? `${value}:00` : value);

/** Kolom `@db.Time` disimpan Prisma sebagai Date; hanya bagian jam (UTC) yang dipakai. */
const toTime = (value: string) => new Date(`1970-01-01T${normalizeJam(value)}Z`);

export const toSeleksiPendaftaranPayload = (body: SeleksiPendaftaranBody, username: string | undefined): SeleksiPendaftaranDataPayload => ({
   id_periode_pendaftaran: body.id_periode_pendaftaran,
   id_jenis_seleksi: body.id_jenis_seleksi,
   urutan: Number(body.urutan),
   persentase: Number(body.persentase),
   user_modified: username,
});

const PESAN_DUA_DESIMAL = "Persentase maksimal dua angka desimal.";

/**
 * - Satu jenis seleksi dan satu nomor urut hanya dipakai sekali per periode.
 * - Total persentase seluruh seleksi pada periode tidak melebihi 100%.
 * `currentId` = baris yang sedang diubah, tidak ikut dihitung.
 */
export const validateSeleksiPendaftaranBody = async (
   prisma: PrismaClient,
   body: SeleksiPendaftaranBody,
   currentId?: string,
): Promise<Record<string, string>> => {
   const errors: Record<string, string> = {};

   const lain = await getSeleksiPendaftaranLainRepository(prisma, body.id_periode_pendaftaran, currentId);

   if (lain.some((item) => item.id_jenis_seleksi === body.id_jenis_seleksi)) {
      errors.id_jenis_seleksi = "Jenis seleksi sudah terdaftar pada periode pendaftaran ini.";
   }

   if (lain.some((item) => Number(item.urutan) === Number(body.urutan))) {
      errors.urutan = "Urutan sudah dipakai seleksi lain.";
   }

   const totalLain = totalBobot(lain.map((item) => Number(item.persentase)));
   if (persentaseLebihDuaDesimal(Number(body.persentase))) {
      errors.persentase = PESAN_DUA_DESIMAL;
   } else if (totalBobot([totalLain, Number(body.persentase)]) > 100) {
      errors.persentase = `Total persentase melebihi 100%. Sisa yang tersedia ${Math.max(0, totalBobot([100, -totalLain]))}%.`;
   }

   return errors;
};

const seleksiPendaftaranNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data seleksi pendaftaran tidak ditemukan.",
   });

/**
 * Pelanggaran unique (P2002) dan foreign key (P2003) dikembalikan sebagai respons 409.
 * Error lain dilempar ulang ke error handler global.
 */
export const handleSeleksiPendaftaranConflict = (error: unknown, reply: FastifyReply) => {
   if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
         return reply.status(409).send({
            success: false,
            message: "Jenis seleksi sudah terdaftar pada periode pendaftaran ini.",
         });
      }

      if (error.code === "P2003") {
         return reply.status(409).send({
            success: false,
            message: "Periode pendaftaran atau jenis seleksi yang dipilih tidak ditemukan.",
         });
      }
   }

   throw error;
};

export const getAllSeleksiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_periode_pendaftaran: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllSeleksiPendaftaranRepository(prisma, { id_periode_pendaftaran: query.id_periode_pendaftaran }),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailSeleksiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_seleksi_pendaftaran: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailSeleksiPendaftaranRepository(prisma, params.id_seleksi_pendaftaran),
   });

   if (!data) return seleksiPendaftaranNotFound(reply);

   return reply.send({
      success: true,
      data,
   });
};

type SeleksiPendaftaranBulkBody = {
   id_periode_pendaftaran: string;
   seleksi: Array<Omit<SeleksiPendaftaranBody, "id_periode_pendaftaran">>;
};

/**
 * Validasi tambah banyak tahapan seleksi dengan aturan yang sama seperti tambah satu data, dihitung bersama
 * seleksi yang sudah ada dan item lain pada kiriman yang sama. Error memakai key `seleksi.<index>.<kolom>`
 * agar tampil pada baris form yang sesuai.
 */
const validateSeleksiPendaftaranBulkBody = async (prisma: PrismaClient, body: SeleksiPendaftaranBulkBody) => {
   const errors: Record<string, string> = {};
   const lain = await getSeleksiPendaftaranLainRepository(prisma, body.id_periode_pendaftaran);

   const jenisTerpakai = new Set(lain.map((item) => item.id_jenis_seleksi));
   const urutanTerpakai = new Set(lain.map((item) => Number(item.urutan)));
   const totalLain = totalBobot(lain.map((item) => Number(item.persentase)));

   for (const [index, item] of body.seleksi.entries()) {
      const key = (kolom: string) => `seleksi.${index}.${kolom}`;

      if (persentaseLebihDuaDesimal(Number(item.persentase))) errors[key("persentase")] = PESAN_DUA_DESIMAL;

      if (jenisTerpakai.has(item.id_jenis_seleksi)) {
         errors[key("id_jenis_seleksi")] = "Jenis seleksi sudah terdaftar atau dipilih lebih dari sekali.";
      }
      jenisTerpakai.add(item.id_jenis_seleksi);

      if (urutanTerpakai.has(Number(item.urutan))) {
         errors[key("urutan")] = "Urutan sudah dipakai seleksi lain.";
      }
      urutanTerpakai.add(Number(item.urutan));
   }

   const totalBaru = totalBobot(body.seleksi.map((item) => Number(item.persentase)));
   if (totalBobot([totalLain, totalBaru]) > 100) {
      const pesan = `Total persentase melebihi 100%. Sisa yang tersedia ${Math.max(0, totalBobot([100, -totalLain]))}%.`;
      for (const index of body.seleksi.keys()) errors[`seleksi.${index}.persentase`] ??= pesan;
   }

   return errors;
};

export const createSeleksiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as SeleksiPendaftaranBulkBody;

   const errors = await validateSeleksiPendaftaranBulkBody(prisma, body);
   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   const username = request.user?.preferred_username;
   const payloads = body.seleksi.map((item) =>
      toSeleksiPendaftaranPayload({ ...item, id_periode_pendaftaran: body.id_periode_pendaftaran }, username),
   );

   try {
      await createManySeleksiPendaftaranRepository(prisma, payloads);
   } catch (error) {
      return handleSeleksiPendaftaranConflict(error, reply);
   }

   await forgetPeriodePendaftaranCache(request);
   await forgetSeleksiPendaftaranCache(request);

   return reply.send({
      success: true,
      message: `${payloads.length} tahapan seleksi berhasil ditambahkan.`,
   });
};

export const updateSeleksiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_seleksi_pendaftaran: string };
   const body = request.body as SeleksiPendaftaranBody;

   const errors = await validateSeleksiPendaftaranBody(prisma, body, params.id_seleksi_pendaftaran);
   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   let updated: number;

   try {
      updated = await updateSeleksiPendaftaranRepository(
         prisma,
         params.id_seleksi_pendaftaran,
         toSeleksiPendaftaranPayload(body, request.user?.preferred_username),
      );
   } catch (error) {
      return handleSeleksiPendaftaranConflict(error, reply);
   }

   if (updated === 0) return seleksiPendaftaranNotFound(reply);

   await forgetPeriodePendaftaranCache(request);
   await forgetSeleksiPendaftaranCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteSeleksiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_seleksi_pendaftaran: string };

   if (await jumlahPesertaJadwalRepository(prisma, { id_seleksi_pendaftaran: params.id_seleksi_pendaftaran })) {
      return reply.status(409).send({ success: false, message: PESAN_JADWAL_PUNYA_PESERTA });
   }

   const deleted = await deleteSeleksiPendaftaranRepository(prisma, params.id_seleksi_pendaftaran);

   if (deleted === 0) return seleksiPendaftaranNotFound(reply);

   await forgetPeriodePendaftaranCache(request);
   await forgetSeleksiPendaftaranCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

type JadwalSeleksiPendaftaranBody = {
   id_periode_pendaftaran: string;
   id_seleksi_pendaftaran: string;
   id_jenis_program_periode_pendaftaran: string;
   tanggal_mulai: string;
   tanggal_selesai: string;
   jam_mulai: string;
   jam_selesai: string;
};

type JadwalSeleksiPendaftaranItem = Omit<JadwalSeleksiPendaftaranBody, "id_periode_pendaftaran">;

type JadwalSeleksiPendaftaranBulkBody = {
   id_periode_pendaftaran: string;
   jadwal: JadwalSeleksiPendaftaranItem[];
};

const toJadwalSeleksiPendaftaranPayload = (
   body: JadwalSeleksiPendaftaranBody,
   username: string | undefined,
): JadwalSeleksiPendaftaranDataPayload => ({
   id_periode_pendaftaran: body.id_periode_pendaftaran,
   id_seleksi_pendaftaran: body.id_seleksi_pendaftaran,
   id_jenis_program_periode_pendaftaran: body.id_jenis_program_periode_pendaftaran,
   tanggal_mulai: new Date(body.tanggal_mulai),
   tanggal_selesai: new Date(body.tanggal_selesai),
   jam_mulai: toTime(body.jam_mulai),
   jam_selesai: toTime(body.jam_selesai),
   user_modified: username,
});

/**
 * - Tahapan seleksi dan jenis program harus terdaftar pada periode yang sama.
 * - Satu tahapan seleksi hanya boleh punya satu jadwal per jenis program dalam periode.
 * - Tanggal selesai tidak sebelum tanggal mulai; pada hari yang sama, jam selesai harus setelah jam mulai.
 * `prefix` dipakai form tambah banyak (`jadwal.<index>.`) agar error tampil di baris yang sesuai.
 */
export const jadwalSeleksiSudahAda = "Tahapan seleksi ini sudah dijadwalkan untuk jenis program tersebut.";

const validateJadwalSeleksiItem = (
   item: JadwalSeleksiPendaftaranItem,
   referensi: { seleksi: Set<string>; jenisProgram: Set<string>; seleksiTerjadwal: Set<string> },
   prefix = "",
) => {
   const errors: Record<string, string> = {};

   if (!referensi.seleksi.has(item.id_seleksi_pendaftaran)) {
      errors[`${prefix}id_seleksi_pendaftaran`] = "Tahapan seleksi tidak terdaftar pada periode pendaftaran ini.";
   } else if (referensi.seleksiTerjadwal.has(`${item.id_seleksi_pendaftaran}|${item.id_jenis_program_periode_pendaftaran}`)) {
      errors[`${prefix}id_seleksi_pendaftaran`] = jadwalSeleksiSudahAda;
   }

   if (!referensi.jenisProgram.has(item.id_jenis_program_periode_pendaftaran)) {
      errors[`${prefix}id_jenis_program_periode_pendaftaran`] = "Jenis program tidak terdaftar pada periode pendaftaran ini.";
   }

   if (item.tanggal_selesai < item.tanggal_mulai) {
      errors[`${prefix}tanggal_selesai`] = "Tanggal selesai tidak boleh sebelum tanggal mulai.";
   } else if (item.tanggal_selesai === item.tanggal_mulai && normalizeJam(item.jam_selesai) <= normalizeJam(item.jam_mulai)) {
      errors[`${prefix}jam_selesai`] = "Jam selesai harus setelah jam mulai.";
   }

   return errors;
};

const jadwalSeleksiPendaftaranNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data jadwal seleksi tidak ditemukan.",
   });

/** Pelanggaran unique (P2002) dan foreign key (P2003) dikembalikan sebagai respons 409; error lain dilempar ulang. */
const handleJadwalSeleksiPendaftaranConflict = (error: unknown, reply: FastifyReply) => {
   if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return reply.status(409).send({
         success: false,
         message: jadwalSeleksiSudahAda,
      });
   }

   if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return reply.status(409).send({
         success: false,
         message: "Tahapan seleksi atau jenis program yang dipilih tidak ditemukan.",
      });
   }

   throw error;
};

export const getAllJadwalSeleksiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_periode_pendaftaran: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () =>
         await getAllJadwalSeleksiPendaftaranRepository(prisma, { id_periode_pendaftaran: query.id_periode_pendaftaran }),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailJadwalSeleksiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jadwal_seleksi_pendaftaran: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailJadwalSeleksiPendaftaranRepository(prisma, params.id_jadwal_seleksi_pendaftaran),
   });

   if (!data) return jadwalSeleksiPendaftaranNotFound(reply);

   return reply.send({
      success: true,
      data,
   });
};

export const createJadwalSeleksiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as JadwalSeleksiPendaftaranBulkBody;

   const referensi = await getReferensiJadwalSeleksiRepository(prisma, body.id_periode_pendaftaran);
   const errors = Object.assign(
      {},
      ...body.jadwal.map((item, index) => validateJadwalSeleksiItem(item, referensi, `jadwal.${index}.`)),
   ) as Record<string, string>;

   // Satu tahapan seleksi per jenis program hanya boleh muncul sekali dalam satu kiriman.
   const dipilih = new Set<string>();
   body.jadwal.forEach((item, index) => {
      const key = `jadwal.${index}.id_seleksi_pendaftaran`;
      const kunci = `${item.id_seleksi_pendaftaran}|${item.id_jenis_program_periode_pendaftaran}`;
      if (dipilih.has(kunci) && !errors[key]) errors[key] = "Tahapan seleksi untuk jenis program ini sudah dipilih di baris lain.";
      dipilih.add(kunci);
   });

   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   const username = request.user?.preferred_username;
   const payloads = body.jadwal.map((item) =>
      toJadwalSeleksiPendaftaranPayload({ ...item, id_periode_pendaftaran: body.id_periode_pendaftaran }, username),
   );

   try {
      await createManyJadwalSeleksiPendaftaranRepository(prisma, payloads);
   } catch (error) {
      return handleJadwalSeleksiPendaftaranConflict(error, reply);
   }

   await forgetPeriodePendaftaranCache(request);
   await forgetSeleksiPendaftaranCache(request);

   return reply.send({
      success: true,
      message: `${payloads.length} jadwal seleksi berhasil ditambahkan.`,
   });
};

/** Dipakai juga oleh modul `/pengaturan/seleksi-pendaftaran`; periode diambil dari body. */
export const saveJadwalSeleksiPendaftaran = async (
   prisma: PrismaClient,
   id: string,
   body: JadwalSeleksiPendaftaranBody,
   username: string | undefined,
   reply: FastifyReply,
): Promise<FastifyReply | null> => {
   const referensi = await getReferensiJadwalSeleksiRepository(prisma, body.id_periode_pendaftaran, id);
   const errors = validateJadwalSeleksiItem(body, referensi);
   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   // Peserta ditempatkan menurut jenis program jadwal; jenis program tidak boleh diganti selama ada penempatan.
   if (
      await jumlahPesertaJadwalRepository(prisma, {
         id,
         id_jenis_program_periode_pendaftaran: { not: body.id_jenis_program_periode_pendaftaran },
      })
   ) {
      return reply.status(409).send({ success: false, message: PESAN_JADWAL_PUNYA_PESERTA });
   }

   let updated: number;

   try {
      updated = await updateJadwalSeleksiPendaftaranRepository(prisma, id, toJadwalSeleksiPendaftaranPayload(body, username));
   } catch (error) {
      return handleJadwalSeleksiPendaftaranConflict(error, reply);
   }

   if (updated === 0) return jadwalSeleksiPendaftaranNotFound(reply);

   return null;
};

export const updateJadwalSeleksiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jadwal_seleksi_pendaftaran: string };

   const failed = await saveJadwalSeleksiPendaftaran(
      prisma,
      params.id_jadwal_seleksi_pendaftaran,
      request.body as JadwalSeleksiPendaftaranBody,
      request.user?.preferred_username,
      reply,
   );
   if (failed) return failed;

   await forgetPeriodePendaftaranCache(request);
   await forgetSeleksiPendaftaranCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteJadwalSeleksiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_jadwal_seleksi_pendaftaran: string };

   if (await jumlahPesertaJadwalRepository(prisma, { id: params.id_jadwal_seleksi_pendaftaran })) {
      return reply.status(409).send({ success: false, message: PESAN_JADWAL_PUNYA_PESERTA });
   }

   const deleted = await deleteJadwalSeleksiPendaftaranRepository(prisma, params.id_jadwal_seleksi_pendaftaran);

   if (deleted === 0) return jadwalSeleksiPendaftaranNotFound(reply);

   await forgetPeriodePendaftaranCache(request);
   await forgetSeleksiPendaftaranCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

type KomposisiSeleksiPendaftaranBody = {
   id_periode_pendaftaran: string;
   id_jenis_program_periode_pendaftaran: string;
   id_komposisi_seleksi: string;
   id_jenis_seleksi: string;
};

const toKomposisiSeleksiPendaftaranPayload = (
   body: KomposisiSeleksiPendaftaranBody,
   username: string | undefined,
): KomposisiSeleksiPendaftaranDataPayload => ({
   id_periode_pendaftaran: body.id_periode_pendaftaran,
   id_jenis_program_periode_pendaftaran: body.id_jenis_program_periode_pendaftaran,
   id_komposisi_seleksi: body.id_komposisi_seleksi,
   id_jenis_seleksi: body.id_jenis_seleksi,
   user_modified: username,
});

const komposisiSeleksiPendaftaranNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data komposisi seleksi pendaftaran tidak ditemukan.",
   });

/**
 * Pelanggaran unique (P2002) dan foreign key (P2003) dikembalikan sebagai respons 409.
 * Error lain dilempar ulang ke error handler global.
 */
const handleKomposisiSeleksiPendaftaranConflict = (error: unknown, reply: FastifyReply) => {
   if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
         return reply.status(409).send({
            success: false,
            message: "Jenis seleksi ini sudah terdaftar pada komposisi dan jenis program yang dipilih.",
         });
      }

      if (error.code === "P2003") {
         return reply.status(409).send({
            success: false,
            message: "Periode pendaftaran, jenis program, komposisi seleksi, atau jenis seleksi yang dipilih tidak ditemukan.",
         });
      }
   }

   throw error;
};

export const getAllKomposisiSeleksiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_periode_pendaftaran: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () =>
         await getAllKomposisiSeleksiPendaftaranRepository(prisma, { id_periode_pendaftaran: query.id_periode_pendaftaran }),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailKomposisiSeleksiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_komposisi_seleksi_pendaftaran: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailKomposisiSeleksiPendaftaranRepository(prisma, params.id_komposisi_seleksi_pendaftaran),
   });

   if (!data) return komposisiSeleksiPendaftaranNotFound(reply);

   return reply.send({
      success: true,
      data,
   });
};

type KomposisiSeleksiPendaftaranBulkBody = {
   id_periode_pendaftaran: string;
   komposisi_seleksi: Array<Omit<KomposisiSeleksiPendaftaranBody, "id_periode_pendaftaran">>;
};

/**
 * Validasi tambah banyak komposisi seleksi (boleh lintas jenis program) dengan aturan yang sama seperti
 * tambah satu data. Error memakai key `komposisi_seleksi.<index>.id_jenis_seleksi` agar tampil pada
 * baris form yang sesuai. Kombinasi jenis program + komposisi + jenis seleksi yang dikirim dua kali juga ditolak.
 */
const validateKomposisiSeleksiPendaftaranBulkBody = async (prisma: PrismaClient, body: KomposisiSeleksiPendaftaranBulkBody) => {
   const errors: Record<string, string> = {};
   const jenisProgramValid = new Map<string, boolean>();
   const seen = new Set<string>();

   for (const [index, item] of body.komposisi_seleksi.entries()) {
      const key = `komposisi_seleksi.${index}.id_jenis_seleksi`;
      const idJenisProgram = item.id_jenis_program_periode_pendaftaran;

      if (!jenisProgramValid.has(idJenisProgram)) {
         jenisProgramValid.set(
            idJenisProgram,
            await isJenisProgramInPeriodeRepository(prisma, idJenisProgram, body.id_periode_pendaftaran),
         );
      }
      if (!jenisProgramValid.get(idJenisProgram)) {
         errors[key] = "Jenis program tidak terdaftar pada periode pendaftaran ini.";
         continue;
      }

      const combination = `${idJenisProgram}:${item.id_komposisi_seleksi}:${item.id_jenis_seleksi}`;
      if (seen.has(combination)) {
         errors[key] = "Jenis seleksi dipilih lebih dari sekali pada komposisi dan jenis program yang sama.";
         continue;
      }
      seen.add(combination);

      const exists = await isKomposisiSeleksiPendaftaranExistsRepository(prisma, {
         id_periode_pendaftaran: body.id_periode_pendaftaran,
         id_jenis_program_periode_pendaftaran: idJenisProgram,
         id_komposisi_seleksi: item.id_komposisi_seleksi,
         id_jenis_seleksi: item.id_jenis_seleksi,
      });
      if (exists) {
         errors[key] = "Jenis seleksi ini sudah terdaftar pada komposisi dan jenis program yang dipilih.";
      }
   }

   return errors;
};

export const createKomposisiSeleksiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as KomposisiSeleksiPendaftaranBulkBody;

   const errors = await validateKomposisiSeleksiPendaftaranBulkBody(prisma, body);
   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   const username = request.user?.preferred_username;
   const payloads = body.komposisi_seleksi.map((item) =>
      toKomposisiSeleksiPendaftaranPayload({ ...item, id_periode_pendaftaran: body.id_periode_pendaftaran }, username),
   );

   try {
      await createManyKomposisiSeleksiPendaftaranRepository(prisma, payloads);
   } catch (error) {
      return handleKomposisiSeleksiPendaftaranConflict(error, reply);
   }

   await forgetPeriodePendaftaranCache(request);

   return reply.send({
      success: true,
      message: `${payloads.length} komposisi seleksi berhasil ditambahkan.`,
   });
};

/**
 * Ubah satu kelompok komposisi seleksi. Kelompok (jenis program + jenis seleksi) diambil dari baris `:id`;
 * body berisi daftar lengkap komposisi yang dicentang, lalu disamakan (tambah yang baru, hapus yang dilepas).
 */
export const updateKomposisiSeleksiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_komposisi_seleksi_pendaftaran: string };
   const body = request.body as { id_periode_pendaftaran: string; id_komposisi_seleksi: string[] };

   const row = await getDetailKomposisiSeleksiPendaftaranRepository(prisma, params.id_komposisi_seleksi_pendaftaran);
   if (!row || row.id_periode_pendaftaran !== body.id_periode_pendaftaran) return komposisiSeleksiPendaftaranNotFound(reply);

   let result: { deleted: number; created: number };

   try {
      result = await syncKelompokKomposisiSeleksiPendaftaranRepository(
         prisma,
         {
            id_periode_pendaftaran: row.id_periode_pendaftaran,
            id_jenis_program_periode_pendaftaran: row.id_jenis_program_periode_pendaftaran,
            id_jenis_seleksi: row.id_jenis_seleksi,
            user_modified: request.user?.preferred_username,
         },
         body.id_komposisi_seleksi,
      );
   } catch (error) {
      return handleKomposisiSeleksiPendaftaranConflict(error, reply);
   }

   await forgetPeriodePendaftaranCache(request);

   return reply.send({
      success: true,
      message: `Komposisi seleksi diperbaharui: ${result.created} ditambahkan, ${result.deleted} dihapus.`,
   });
};

export const deleteKomposisiSeleksiPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_komposisi_seleksi_pendaftaran: string };

   const deleted = await deleteKomposisiSeleksiPendaftaranRepository(prisma, params.id_komposisi_seleksi_pendaftaran);

   if (deleted === 0) return komposisiSeleksiPendaftaranNotFound(reply);

   await forgetPeriodePendaftaranCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

type SyaratPendaftaranBody = {
   id_periode_pendaftaran: string;
   id_jenis_syarat_seleksi: string;
   id_syarat_seleksi: string;
   wajib: IyaTidak;
};

const toSyaratPendaftaranPayload = (body: SyaratPendaftaranBody, username: string | undefined): SyaratPendaftaranDataPayload => ({
   id_periode_pendaftaran: body.id_periode_pendaftaran,
   id_jenis_syarat_seleksi: body.id_jenis_syarat_seleksi,
   id_syarat_seleksi: body.id_syarat_seleksi,
   wajib: body.wajib,
   user_modified: username,
});

/**
 * Kombinasi jenis syarat + syarat seleksi hanya boleh terdaftar sekali pada satu periode.
 */
const validateSyaratPendaftaranBody = async (
   prisma: PrismaClient,
   body: SyaratPendaftaranBody,
   currentId?: string,
): Promise<Record<string, string>> => {
   const errors: Record<string, string> = {};

   const exists = await isSyaratPendaftaranExistsRepository(prisma, body, currentId);

   if (exists) {
      errors.id_syarat_seleksi = "Syarat seleksi ini sudah terdaftar untuk jenis syarat yang dipilih.";
   }

   return errors;
};

const syaratPendaftaranNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data syarat pendaftaran tidak ditemukan.",
   });

/**
 * Pelanggaran unique (P2002) dan foreign key (P2003) dikembalikan sebagai respons 409.
 * Error lain dilempar ulang ke error handler global.
 */
const handleSyaratPendaftaranConflict = (error: unknown, reply: FastifyReply) => {
   if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") {
         return reply.status(409).send({
            success: false,
            message: "Syarat seleksi ini sudah terdaftar untuk jenis syarat yang dipilih.",
         });
      }

      if (error.code === "P2003") {
         return reply.status(409).send({
            success: false,
            message: "Periode pendaftaran, jenis syarat, atau syarat seleksi yang dipilih tidak ditemukan.",
         });
      }
   }

   throw error;
};

export const getAllSyaratPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_periode_pendaftaran: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllSyaratPendaftaranRepository(prisma, { id_periode_pendaftaran: query.id_periode_pendaftaran }),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailSyaratPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_syarat_pendaftaran: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailSyaratPendaftaranRepository(prisma, params.id_syarat_pendaftaran),
   });

   if (!data) return syaratPendaftaranNotFound(reply);

   return reply.send({
      success: true,
      data,
   });
};

type SyaratPendaftaranBulkBody = {
   id_periode_pendaftaran: string;
   syarat_pendaftaran: Array<Omit<SyaratPendaftaranBody, "id_periode_pendaftaran">>;
};

/**
 * Validasi tambah banyak syarat (boleh lintas jenis syarat) dengan aturan yang sama seperti tambah satu data.
 * Error memakai key `syarat_pendaftaran.<index>.id_syarat_seleksi` agar tampil pada baris form yang sesuai.
 * Pasangan jenis syarat + syarat seleksi yang dikirim dua kali juga ditolak.
 */
const validateSyaratPendaftaranBulkBody = async (prisma: PrismaClient, body: SyaratPendaftaranBulkBody) => {
   const errors: Record<string, string> = {};
   const seen = new Set<string>();

   for (const [index, item] of body.syarat_pendaftaran.entries()) {
      const key = `syarat_pendaftaran.${index}.id_syarat_seleksi`;

      const pair = `${item.id_jenis_syarat_seleksi}:${item.id_syarat_seleksi}`;
      if (seen.has(pair)) {
         errors[key] = "Syarat seleksi dipilih lebih dari sekali pada jenis syarat yang sama.";
         continue;
      }
      seen.add(pair);

      const exists = await isSyaratPendaftaranExistsRepository(prisma, {
         id_periode_pendaftaran: body.id_periode_pendaftaran,
         id_jenis_syarat_seleksi: item.id_jenis_syarat_seleksi,
         id_syarat_seleksi: item.id_syarat_seleksi,
      });
      if (exists) {
         errors[key] = "Syarat seleksi ini sudah terdaftar untuk jenis syarat yang dipilih.";
      }
   }

   return errors;
};

export const createSyaratPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as SyaratPendaftaranBulkBody;

   const errors = await validateSyaratPendaftaranBulkBody(prisma, body);
   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   const username = request.user?.preferred_username;
   const payloads = body.syarat_pendaftaran.map((item) =>
      toSyaratPendaftaranPayload({ ...item, id_periode_pendaftaran: body.id_periode_pendaftaran }, username),
   );

   try {
      await createManySyaratPendaftaranRepository(prisma, payloads);
   } catch (error) {
      return handleSyaratPendaftaranConflict(error, reply);
   }

   await forgetPeriodePendaftaranCache(request);
   await forgetSyaratSeleksiCache(request);

   return reply.send({
      success: true,
      message: `${payloads.length} syarat pendaftaran berhasil ditambahkan.`,
   });
};

export const updateSyaratPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_syarat_pendaftaran: string };
   const body = request.body as SyaratPendaftaranBody;

   const errors = await validateSyaratPendaftaranBody(prisma, body, params.id_syarat_pendaftaran);
   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   let updated: number;

   try {
      updated = await updateSyaratPendaftaranRepository(
         prisma,
         params.id_syarat_pendaftaran,
         toSyaratPendaftaranPayload(body, request.user?.preferred_username),
      );
   } catch (error) {
      return handleSyaratPendaftaranConflict(error, reply);
   }

   if (updated === 0) return syaratPendaftaranNotFound(reply);

   await forgetPeriodePendaftaranCache(request);
   await forgetSyaratSeleksiCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteSyaratPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_syarat_pendaftaran: string };

   const tolak = pesanTolakHapusSyarat(await jumlahBerkasSyaratPendaftaranRepository(prisma, params.id_syarat_pendaftaran));
   if (tolak) return reply.status(409).send({ success: false, message: tolak });

   const deleted = await deleteSyaratPendaftaranRepository(prisma, params.id_syarat_pendaftaran);

   if (deleted === 0) return syaratPendaftaranNotFound(reply);

   await forgetPeriodePendaftaranCache(request);
   await forgetSyaratSeleksiCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

type KuesionerPendaftaranBody = {
   id_periode_pendaftaran: string;
   id_kuesioner_pmb: string;
};

const toKuesionerPendaftaranPayload = (body: KuesionerPendaftaranBody, username: string | undefined): KuesionerPendaftaranDataPayload => ({
   id_periode_pendaftaran: body.id_periode_pendaftaran,
   id_kuesioner_pmb: body.id_kuesioner_pmb,
   user_modified: username,
});

/** Satu kuesioner PMB hanya boleh dipasang sekali pada satu periode. */
const validateKuesionerPendaftaranBody = async (
   prisma: PrismaClient,
   body: KuesionerPendaftaranBody,
   currentId?: string,
): Promise<Record<string, string>> => {
   const errors: Record<string, string> = {};

   const exists = await isKuesionerPendaftaranExistsRepository(prisma, body, currentId);

   if (exists) {
      errors.id_kuesioner_pmb = "Kuesioner ini sudah terdaftar pada periode pendaftaran ini.";
   }

   return errors;
};

const kuesionerPendaftaranNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data kuesioner pendaftaran tidak ditemukan.",
   });

/**
 * Pelanggaran foreign key (P2003) dikembalikan sebagai respons 409.
 * Error lain dilempar ulang ke error handler global.
 */
const handleKuesionerPendaftaranConflict = (error: unknown, reply: FastifyReply) => {
   if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return reply.status(409).send({
         success: false,
         message: "Periode pendaftaran atau kuesioner yang dipilih tidak ditemukan.",
      });
   }

   throw error;
};

export const getAllKuesionerPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_periode_pendaftaran: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllKuesionerPendaftaranRepository(prisma, { id_periode_pendaftaran: query.id_periode_pendaftaran }),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailKuesionerPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_kuesioner_pendaftaran: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailKuesionerPendaftaranRepository(prisma, params.id_kuesioner_pendaftaran),
   });

   if (!data) return kuesionerPendaftaranNotFound(reply);

   return reply.send({
      success: true,
      data,
   });
};

type KuesionerPendaftaranBulkBody = {
   id_periode_pendaftaran: string;
   kuesioner: Array<Omit<KuesionerPendaftaranBody, "id_periode_pendaftaran">>;
};

/**
 * Validasi tambah banyak kuesioner dengan aturan yang sama seperti tambah satu data. Error memakai key
 * `kuesioner.<index>.id_kuesioner_pmb` agar tampil pada baris form yang sesuai. Kuesioner yang dikirim dua kali ditolak.
 */
const validateKuesionerPendaftaranBulkBody = async (prisma: PrismaClient, body: KuesionerPendaftaranBulkBody) => {
   const errors: Record<string, string> = {};
   const seen = new Set<string>();

   for (const [index, item] of body.kuesioner.entries()) {
      const key = `kuesioner.${index}.id_kuesioner_pmb`;

      if (seen.has(item.id_kuesioner_pmb)) {
         errors[key] = "Kuesioner dipilih lebih dari sekali.";
         continue;
      }
      seen.add(item.id_kuesioner_pmb);

      const exists = await isKuesionerPendaftaranExistsRepository(prisma, {
         id_periode_pendaftaran: body.id_periode_pendaftaran,
         id_kuesioner_pmb: item.id_kuesioner_pmb,
      });
      if (exists) {
         errors[key] = "Kuesioner ini sudah terdaftar pada periode pendaftaran ini.";
      }
   }

   return errors;
};

export const createKuesionerPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as KuesionerPendaftaranBulkBody;

   const errors = await validateKuesionerPendaftaranBulkBody(prisma, body);
   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   const username = request.user?.preferred_username;
   const payloads = body.kuesioner.map((item) =>
      toKuesionerPendaftaranPayload({ ...item, id_periode_pendaftaran: body.id_periode_pendaftaran }, username),
   );

   try {
      await createManyKuesionerPendaftaranRepository(prisma, payloads);
   } catch (error) {
      return handleKuesionerPendaftaranConflict(error, reply);
   }

   await forgetPeriodePendaftaranCache(request);

   return reply.send({
      success: true,
      message: `${payloads.length} kuesioner berhasil ditambahkan.`,
   });
};

/**
 * Kuesioner periode yang sudah dijawab pendaftar periode itu tidak boleh dilepas (hapus, atau ganti kuesioner/periode).
 * Tanpa `baru` berarti hapus.
 */
const kuesionerPeriodeTerkunci = async (prisma: PrismaClient | Prisma.TransactionClient, id: string, baru?: KuesionerPendaftaranBody) => {
   const lama = await prisma.kuesioner_pendaftaran.findUnique({
      where: { id },
      select: { id_periode_pendaftaran: true, id_kuesioner_pmb: true },
   });
   if (!lama) return false;
   if (baru && baru.id_periode_pendaftaran === lama.id_periode_pendaftaran && baru.id_kuesioner_pmb === lama.id_kuesioner_pmb) return false;
   return kuesionerDijawabDiPeriode(prisma, lama.id_periode_pendaftaran, lama.id_kuesioner_pmb);
};

/**
 * Cek "sudah dijawab" lalu ubah/hapus di bawah kunci baris. Konfirmasi daftar ulang mengunci baris yang sama
 * (FOR SHARE), sehingga jawaban tidak bisa masuk di antara pengecekan dan perubahan.
 * Raw SQL: Prisma tidak punya penguncian baris (FOR UPDATE).
 */
const denganKunciKuesionerPeriode = <T>(prisma: PrismaClient, id: string, fn: (tx: Prisma.TransactionClient) => Promise<T>) =>
   prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM kuesioner_pendaftaran WHERE id = ${id}::uuid FOR UPDATE`;
      return fn(tx);
   });

export const updateKuesionerPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_kuesioner_pendaftaran: string };
   const body = request.body as KuesionerPendaftaranBody;

   const errors = await validateKuesionerPendaftaranBody(prisma, body, params.id_kuesioner_pendaftaran);
   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   let updated: number | "terkunci";

   try {
      updated = await denganKunciKuesionerPeriode(prisma, params.id_kuesioner_pendaftaran, async (tx) =>
         (await kuesionerPeriodeTerkunci(tx, params.id_kuesioner_pendaftaran, body))
            ? "terkunci"
            : await updateKuesionerPendaftaranRepository(
                 tx,
                 params.id_kuesioner_pendaftaran,
                 toKuesionerPendaftaranPayload(body, request.user?.preferred_username),
              ),
      );
   } catch (error) {
      return handleKuesionerPendaftaranConflict(error, reply);
   }

   if (updated === "terkunci") return reply.status(409).send({ success: false, message: PESAN_KUESIONER_DIJAWAB });

   if (updated === 0) return kuesionerPendaftaranNotFound(reply);

   await forgetPeriodePendaftaranCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteKuesionerPendaftaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_kuesioner_pendaftaran: string };

   const deleted = await denganKunciKuesionerPeriode(prisma, params.id_kuesioner_pendaftaran, async (tx) =>
      (await kuesionerPeriodeTerkunci(tx, params.id_kuesioner_pendaftaran))
         ? "terkunci"
         : await deleteKuesionerPendaftaranRepository(tx, params.id_kuesioner_pendaftaran),
   );
   if (deleted === "terkunci") return reply.status(409).send({ success: false, message: PESAN_KUESIONER_DIJAWAB });

   if (deleted === 0) return kuesionerPendaftaranNotFound(reply);

   await forgetPeriodePendaftaranCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};
