import { FastifyReply, FastifyRequest } from "fastify";
import { Prisma, PrismaClient } from "../../../../generated/prisma/client";
import { querystring } from "../../common/schema";
import { DateHelper } from "../../helpers/date";
import { forgetByPattern, forgetByRequest, remember } from "../../helpers/redis/cache";
import { buildCacheKey } from "../../helpers/redis/cache-key";
import type { IyaTidak } from "../../../types/iya_tidak";
import { konflikAkunPeriode, statusUbahPendaftar, tolakAktivasiUlang } from "./aturan";
import { dataBayarFormulir, tagihanUntukKlien } from "../tagihan/aturan";
import { getTagihanFormulirRepository } from "../portal/pendaftaran/repository";
import { tentukanSumber } from "./sumber";
import type { JenisGolonganDarah } from "../../../types/jenis_golongan_darah";
import type { Jeniskelamin } from "../../../types/jeniskelamin";
import { fotoUntukAdmin, getFotoRepository } from "./foto";
import {
   adaVerifikasiBerkasRepository,
   cariWilayahRepository,
   getKeluargaRepository,
   getJenjangDiterimaRepository,
   getJenjangOfJenisInstitusiRepository,
   cariPerguruanTinggiRepository,
   cariSekolahRepository,
   getPendidikanFormOptionsRepository,
   getPerguruanTinggiOfProdiRepository,
   getProdiPerguruanTinggiRepository,
   getPendidikanRepository,
   isPendaftarAdaRepository,
   upsertPendidikanRepository,
   upsertKeluargaRepository,
   type JenisKeluarga,
   type KeluargaPayload,
   createPilihanProdiRepository,
   createRepository,
   type Db,
   deletePilihanProdiRepository,
   deleteRepository,
   getAllPilihanProdiRepository,
   getAllRepository,
   getDetailPilihanProdiRepository,
   getDetailRepository,
   getIdPilihanProdiOfPendaftarRepository,
   getFormOptionsRepository,
   getKodePendaftarFormatRepository,
   getPeriodeOfJenisProgramRepository,
   getPendaftarOfPilihanProdiRepository,
   getPeriodeOfPendaftarRepository,
   getPilihanProdiOwnerRepository,
   isNikTerpakaiRepository,
   isProgramStudiDibukaRepository,
   isProgramStudiDipilihRepository,
   updatePilihanProdiRepository,
   updateUrutanPilihanProdiRepository,
   updateRepository,
   type KebutuhanKhususInput,
   type PendaftarDataPayload,
   type PilihanProdiPendaftarDataPayload,
} from "./repository";
import { ID_KEBUTUHAN_KHUSUS_LAINNYA, KEBUTUHAN_KHUSUS_EKSKLUSIF } from "./schema";
import type { StatusVerifikasiPendaftar } from "./verifikasi-berkas";

type PendaftarQuery = querystring & {
   id_periode_pendaftaran?: string;
   id_jenis_program?: string;
   id_periode?: number | "";
   id_gelombang?: string;
   id_jalur_pendaftaran?: number | "";
   aktif?: IyaTidak | "";
   finalisasi_data?: IyaTidak | "";
   status_verifikasi_berkas?: StatusVerifikasiPendaftar | "";
   status_bayar_formulir?: IyaTidak | "";
};

type PendaftarBody = {
   nama_mahasiswa: string;
   jenis_kelamin: Jeniskelamin;
   tempat_lahir: string;
   tanggal_lahir: string;
   id_agama: number;
   nik: string;
   nisn: string;
   npwp?: string | null;
   nomor_kk: string;
   id_negara: string;
   jalan: string;
   dusun: string;
   rt?: string | null;
   rw?: string | null;
   kelurahan?: string | null;
   kode_pos: number;
   id_wilayah: string;
   id_jenis_tinggal: number;
   id_alat_transportasi: number;
   telepon?: string | null;
   handphone?: string | null;
   email: string;
   penerima_kps?: IyaTidak | null;
   nomor_kps?: string | null;
   id_suku?: string | null;
   berat_badan?: number | null;
   tinggi_badan?: number | null;
   golongan_darah?: JenisGolonganDarah | null;
   id_jas_almamater: number;
   kebutuhan_khusus?: IyaTidak;
   id_kebutuhan_khusus?: number[];
   aktif?: IyaTidak;
   finalisasi_data?: IyaTidak;
};

export type PendaftarCreateBody = PendaftarBody & { id_periode_pendaftaran: string; id_jenis_program_periode_pendaftaran: string };

/** Bentrok kode pendaftar karena pendaftaran bersamaan dicoba ulang sebanyak ini. */
const MAX_PERCOBAAN_KODE = 3;

/** String kosong disimpan sebagai `null`. */
const textOrNull = (value?: string | null) => value?.trim() || null;

const toPayload = (body: PendaftarBody): PendaftarDataPayload => ({
   nama_mahasiswa: body.nama_mahasiswa.trim(),
   jenis_kelamin: body.jenis_kelamin,
   tempat_lahir: body.tempat_lahir.trim(),
   tanggal_lahir: new Date(body.tanggal_lahir),
   id_agama: Number(body.id_agama),
   nik: body.nik,
   nisn: body.nisn,
   npwp: textOrNull(body.npwp),
   nomor_kk: body.nomor_kk,
   id_negara: body.id_negara,
   jalan: body.jalan.trim(),
   dusun: body.dusun.trim(),
   rt: textOrNull(body.rt),
   rw: textOrNull(body.rw),
   kelurahan: textOrNull(body.kelurahan),
   kode_pos: Number(body.kode_pos),
   id_wilayah: body.id_wilayah,
   id_jenis_tinggal: Number(body.id_jenis_tinggal),
   id_alat_transportasi: Number(body.id_alat_transportasi),
   telepon: textOrNull(body.telepon),
   handphone: textOrNull(body.handphone),
   email: body.email.trim(),
   penerima_kps: body.penerima_kps ?? null,
   // Nomor KPS hanya disimpan untuk penerima KPS.
   nomor_kps: body.penerima_kps === "IYA" ? textOrNull(body.nomor_kps) : null,
   id_suku: body.id_suku || null,
   berat_badan: body.berat_badan == null ? null : Number(body.berat_badan),
   tinggi_badan: body.tinggi_badan == null ? null : Number(body.tinggi_badan),
   golongan_darah: body.golongan_darah ?? null,
   id_jas_almamater: Number(body.id_jas_almamater),
   kebutuhan_khusus: body.kebutuhan_khusus ?? "TIDAK",
   aktif: body.aktif ?? "IYA",
   finalisasi_data: body.finalisasi_data ?? "TIDAK",
});

/** Jenis kebutuhan khusus hanya disimpan untuk pendaftar berkebutuhan khusus. */
const toKebutuhanKhusus = (body: PendaftarBody, request: FastifyRequest): KebutuhanKhususInput => ({
   ids: body.kebutuhan_khusus === "IYA" ? [...new Set(body.id_kebutuhan_khusus ?? [])] : [],
   user_modified: request.user?.preferred_username,
});

/**
 * - Tanggal lahir tidak boleh setelah hari ini (format `YYYY-MM-DD` aman dibandingkan sebagai string).
 * - Penerima KPS wajib mengisi nomor KPS.
 * - Pendaftar berkebutuhan khusus wajib memilih minimal satu jenis kebutuhan khusus.
 */
const validateBody = (body: PendaftarBody): Record<string, string> => {
   const errors: Record<string, string> = {};

   const hariIni = DateHelper.toISODate(new Date()) ?? "";
   if (body.tanggal_lahir > hariIni) {
      errors.tanggal_lahir = "Tanggal lahir tidak boleh setelah hari ini.";
   }

   if (body.penerima_kps === "IYA" && !textOrNull(body.nomor_kps)) {
      errors.nomor_kps = "Nomor KPS wajib diisi untuk penerima KPS.";
   }

   if (body.kebutuhan_khusus === "IYA" && !body.id_kebutuhan_khusus?.length) {
      errors.id_kebutuhan_khusus = "Pilih minimal satu jenis kebutuhan khusus.";
   }

   return errors;
};

const validationFailed = (reply: FastifyReply, errors: Record<string, string>) =>
   reply.status(400).send({
      success: false,
      message: "Validasi gagal",
      errors,
   });

const notFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data pendaftar tidak ditemukan.",
   });

const NIK_TERPAKAI = { nik: "NIK sudah terdaftar pada periode pendaftaran ini." };

/** Jenis program harus salah satu yang dibuka pada periode yang dipilih. */
/**
 * Finalisasi data mensyaratkan pilihan program studi minimal `jumlah_pilihan_wajib` jenis program pendaftar.
 * Mengembalikan error untuk field `finalisasi_data`, atau `null` jika syarat terpenuhi.
 */
const validateFinalisasiPilihan = (jumlahPilihan: number, jumlahWajib: number): Record<string, string> | null => {
   if (jumlahPilihan >= jumlahWajib) return null;

   return {
      finalisasi_data: `Data belum dapat difinalisasi. Pilihan program studi baru ${jumlahPilihan} dari minimal ${jumlahWajib} pilihan.`,
   };
};

const JENIS_PROGRAM_TIDAK_SESUAI = {
   id_jenis_program_periode_pendaftaran: "Jenis program tidak dibuka pada periode pendaftaran ini.",
};

const isUniqueViolation = (error: unknown) => error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";

/** P2003: salah satu id referensi (agama, wilayah, dll.) tidak ditemukan. Error lain dilempar ulang. */
export const handleForeignKey = (error: unknown, reply: FastifyReply) => {
   if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return reply.status(409).send({
         success: false,
         message: "Salah satu data referensi yang dipilih tidak ditemukan.",
      });
   }

   throw error;
};

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as PendaftarQuery;

   const take = Number(query.limit) || 25;
   const filter = {
      take,
      skip: take * (Number(query.page) || 0),
      search: query.search?.trim() || undefined,
      id_periode_pendaftaran: query.id_periode_pendaftaran || undefined,
      id_jenis_program: query.id_jenis_program || undefined,
      id_periode: Number(query.id_periode) || undefined,
      id_gelombang: query.id_gelombang || undefined,
      id_jalur_pendaftaran: Number(query.id_jalur_pendaftaran) || undefined,
      aktif: query.aktif || undefined,
      finalisasi_data: query.finalisasi_data || undefined,
      status_verifikasi_berkas: query.status_verifikasi_berkas || undefined,
      status_bayar_formulir: query.status_bayar_formulir || undefined,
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

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pendaftar: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => {
         const [detail, foto, tagihan] = await Promise.all([
            getDetailRepository(prisma, params.id_pendaftar),
            getFotoRepository(prisma, params.id_pendaftar),
            getTagihanFormulirRepository(prisma, params.id_pendaftar),
         ]);
         return detail && foto
            ? {
                 ...detail,
                 foto: fotoUntukAdmin(foto),
                 tagihan_formulir: tagihanUntukKlien(tagihan, DateHelper.toISODate(new Date()) ?? ""),
              }
            : null;
      },
   });

   if (!data) return notFound(reply);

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

export const cariWilayahService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { query } = request.query as { query: string };

   const data = await cariWilayahRepository(prisma, query.trim());

   return reply.send({
      success: true,
      data,
   });
};

/**
 * Kode pendaftar dibentuk dari pengaturan periode; periode tanpa prefix atau jumlah digit kode ditolak.
 * `opsi.id_auth_user` diisi portal pendaftaran untuk mengaitkan pendaftar dengan akunnya.
 */
/** Hasil pembuatan pendaftar: data yang dibuat, atau kegagalan beserta status HTTP-nya. */
export type GagalBuatPendaftar = { status: number; message: string; errors?: Record<string, string> };
export type HasilBuatPendaftar = { id: string; kode_pendaftar: string } | GagalBuatPendaftar;

export const gagalBuat = (hasil: HasilBuatPendaftar): hasil is GagalBuatPendaftar => "status" in hasil;

export type OpsiBuatPendaftar = {
   id_auth_user?: string;
   izinkanKhususKlaim?: boolean;
   sumber?: "IMPORT";
   /** Menggantikan status bayar formulir hasil tarif (klaim nasional: lunas tanpa tagihan). */
   bayar?: ReturnType<typeof dataBayarFormulir>;
   user_modified?: string;
};

const gagalValidasi = (errors: Record<string, string>): GagalBuatPendaftar => ({ status: 400, message: "Validasi gagal", errors });

/**
 * Validasi dan satu kali percobaan menyimpan pendaftar baru. Mengembalikan hasil, bukan menulis ke `reply`,
 * agar bisa dipakai di dalam transaksi pemanggil. Error database (mis. P2002) dilempar ke pemanggil;
 * gunakan `jalankanBuatPendaftar` untuk percobaan ulang kode pendaftar.
 */
export const buatPendaftar = async (db: Db, body: PendaftarCreateBody, opsi: OpsiBuatPendaftar = {}): Promise<HasilBuatPendaftar> => {
   const errors = validateBody(body);
   if (Object.keys(errors).length > 0) return gagalValidasi(errors);

   const format = await getKodePendaftarFormatRepository(db, body.id_periode_pendaftaran);
   if (!format) return gagalValidasi({ id_periode_pendaftaran: "Periode pendaftaran tidak ditemukan." });

   if (format.khusus_klaim === "IYA" && !opsi.izinkanKhususKlaim) {
      return {
         status: 422,
         message: "Validasi gagal",
         errors: { id_periode_pendaftaran: "Periode ini khusus untuk klaim peserta lulus seleksi nasional." },
      };
   }

   const prefix = format.prefik_kode_pendaftar?.trim();
   const jumlahDigit = Number(format.jumlah_kode_pendaftar) || 0;
   if (!prefix || jumlahDigit < 1) {
      return gagalValidasi({
         id_periode_pendaftaran: "Periode pendaftaran belum mengatur prefix dan jumlah digit kode pendaftar.",
      });
   }

   const jenisProgram = await getPeriodeOfJenisProgramRepository(db, body.id_jenis_program_periode_pendaftaran);
   if (jenisProgram?.id_periode_pendaftaran !== body.id_periode_pendaftaran) {
      return gagalValidasi(JENIS_PROGRAM_TIDAK_SESUAI);
   }

   // Pendaftar baru belum punya pilihan program studi.
   if (body.finalisasi_data === "IYA") {
      const finalisasiError = validateFinalisasiPilihan(0, Number(jenisProgram.jumlah_pilihan_wajib));
      if (finalisasiError) return gagalValidasi(finalisasiError);
   }

   const nikFilter = { nik: body.nik.trim(), id_periode_pendaftaran: body.id_periode_pendaftaran };
   if (await isNikTerpakaiRepository(db, nikFilter)) return gagalValidasi(NIK_TERPAKAI);

   let bayar = opsi.bayar;
   if (!bayar) {
      const tarif = await db.tarif_formulir.findUnique({
         where: {
            id_periode_pendaftaran_id_jenis_program_periode_pendaftaran: {
               id_periode_pendaftaran: body.id_periode_pendaftaran,
               id_jenis_program_periode_pendaftaran: body.id_jenis_program_periode_pendaftaran,
            },
         },
         select: { nominal: true, tanggal_akhir: true },
      });
      bayar = dataBayarFormulir({
         berbayar: format.berbayar,
         nominal: tarif ? Number(tarif.nominal) : null,
         tanggal_akhir: tarif ? DateHelper.toISODate(tarif.tanggal_akhir) : null,
      });
   }

   const created = await createRepository(db, {
      bayar,
      id_periode_pendaftaran: body.id_periode_pendaftaran,
      id_jenis_program_periode_pendaftaran: body.id_jenis_program_periode_pendaftaran,
      prefix,
      jumlahDigit,
      tanggal_daftar: new Date(DateHelper.toISODate(new Date()) ?? ""),
      payload: toPayload(body),
      kebutuhanKhusus: {
         ids: body.kebutuhan_khusus === "IYA" ? [...new Set(body.id_kebutuhan_khusus ?? [])] : [],
         user_modified: opsi.user_modified,
      },
      id_auth_user: opsi.id_auth_user,
      sumber: tentukanSumber(opsi),
   });

   if (!created) {
      return { status: 409, message: `Nomor urut kode pendaftar periode ini sudah habis (${jumlahDigit} digit).` };
   }

   return created;
};

/**
 * Menjalankan `jalankan` (satu percobaan, boleh membuka transaksinya sendiri) dengan percobaan ulang saat kode
 * pendaftar bentrok (P2002). Seluruh percobaan diulang dari awal agar transaksi yang sudah gagal tidak dilanjutkan.
 */
export const jalankanBuatPendaftar = async <T extends HasilBuatPendaftar>(
   prisma: PrismaClient,
   body: PendaftarCreateBody,
   jalankan: () => Promise<T>,
   /** Bila diisi, P2002 pada unik akun+periode dikembalikan ini tanpa percobaan ulang (klaim nasional). */
   konflikAkunPeriodeSebagai?: GagalBuatPendaftar,
): Promise<T | GagalBuatPendaftar> => {
   const nikFilter = { nik: body.nik.trim(), id_periode_pendaftaran: body.id_periode_pendaftaran };

   for (let percobaan = 1; ; percobaan++) {
      try {
         return await jalankan();
      } catch (error) {
         if (
            konflikAkunPeriodeSebagai &&
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002" &&
            konflikAkunPeriode(error.meta)
         ) {
            return konflikAkunPeriodeSebagai;
         }

         // P2002 bisa dari kode pendaftar (bentrok urutan, coba lagi) atau NIK yang baru saja didaftarkan request lain.
         if (isUniqueViolation(error) && (await isNikTerpakaiRepository(prisma, nikFilter))) return gagalValidasi(NIK_TERPAKAI);

         if (isUniqueViolation(error) && percobaan < MAX_PERCOBAAN_KODE) continue;

         if (isUniqueViolation(error)) {
            return { status: 409, message: "Kode pendaftar bentrok dengan pendaftaran lain. Silakan coba lagi." };
         }

         if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
            return { status: 409, message: "Salah satu data referensi yang dipilih tidak ditemukan." };
         }

         throw error;
      }
   }
};

export const kirimGagalBuat = (reply: FastifyReply, gagal: GagalBuatPendaftar) =>
   reply.status(gagal.status).send({
      success: false,
      message: gagal.message,
      ...(gagal.errors ? { errors: gagal.errors } : {}),
   });

export const createService = async (
   prisma: PrismaClient,
   request: FastifyRequest,
   reply: FastifyReply,
   opsi: { id_auth_user?: string; izinkanKhususKlaim?: boolean; sumber?: "IMPORT" } = {},
) => {
   const body = request.body as PendaftarCreateBody;
   const hasil = await jalankanBuatPendaftar(prisma, body, () =>
      buatPendaftar(prisma, body, { ...opsi, user_modified: request.user?.preferred_username }),
   );

   if (gagalBuat(hasil)) return kirimGagalBuat(reply, hasil);

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
      data: hasil,
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pendaftar: string };
   const body = request.body as PendaftarBody;

   const errors = validateBody(body);
   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   const current = await getPeriodeOfPendaftarRepository(prisma, params.id_pendaftar);
   if (!current) return notFound(reply);
   const status = statusUbahPendaftar(body, current);

   const tolakAktif = tolakAktivasiUlang({
      aktifBaru: status.aktif,
      aktifLama: current.aktif,
      nimDibatalkan: Boolean(current.pembatalan_nim_pendaftar),
   });
   if (tolakAktif) return reply.status(409).send({ success: false, message: tolakAktif });

   // Hanya diperiksa saat berubah menjadi final, agar data yang sudah final tetap bisa diperbarui.
   if (status.finalisasi_data === "IYA" && current.finalisasi_data !== "IYA") {
      const finalisasiError = validateFinalisasiPilihan(
         current._count.pilihan_prodi_pendaftar,
         Number(current.jenis_program_periode_pendaftaran.jumlah_pilihan_wajib),
      );
      if (finalisasiError) return validationFailed(reply, finalisasiError);
   }

   // Berkas yang sudah diverifikasi tidak boleh kembali bisa diubah pendaftar.
   if (
      status.finalisasi_data === "TIDAK" &&
      current.finalisasi_data === "IYA" &&
      (await adaVerifikasiBerkasRepository(prisma, params.id_pendaftar))
   ) {
      return reply.status(409).send({ success: false, message: "Finalisasi tidak bisa dibatalkan karena berkas sudah diverifikasi." });
   }

   const nikFilter = {
      nik: body.nik.trim(),
      id_periode_pendaftaran: current.id_periode_pendaftaran,
      excludeId: params.id_pendaftar,
   };
   if (await isNikTerpakaiRepository(prisma, nikFilter)) return validationFailed(reply, NIK_TERPAKAI);

   let updated: number;

   try {
      updated = await updateRepository(prisma, params.id_pendaftar, toPayload({ ...body, ...status }), toKebutuhanKhusus(body, request));
   } catch (error) {
      if (isUniqueViolation(error)) return validationFailed(reply, NIK_TERPAKAI);

      return handleForeignKey(error, reply);
   }

   if (updated === 0) return notFound(reply);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pendaftar: string };

   const deleted = await deleteRepository(prisma, params.id_pendaftar);

   if (deleted === 0) return notFound(reply);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

type PilihanProdiQuery = querystring & { id_pendaftar: string };

type PilihanProdiBody = {
   id_program_studi: string;
};

type PilihanProdiCreateBody = PilihanProdiBody & { id_pendaftar: string };

type PendaftarPilihanProdi = {
   id: string;
   id_periode_pendaftaran: string;
   id_jenis_program_periode_pendaftaran: string;
};

/** Isi pesan batas jumlah pilihan, mis. "2 pilihan". */
const jumlahPilihanLabel = (jumlah: number) => `${jumlah} pilihan`;

const toPilihanProdiPayload = (body: PilihanProdiBody, request: FastifyRequest): PilihanProdiPendaftarDataPayload => ({
   id_program_studi: body.id_program_studi,
   user_modified: request.user?.preferred_username,
});

/**
 * - Prodi harus dibuka pada periode dan jenis program pendaftar. Saat ubah data, prodi yang sudah tersimpan
 *   (`currentIdProgramStudi`) tidak diperiksa ulang agar data lama tetap bisa diperbarui.
 * - Prodi tidak boleh dipilih dua kali oleh pendaftar yang sama (`currentId` = baris yang sedang diubah).
 */
const validatePilihanProdiBody = async (
   prisma: PrismaClient,
   pendaftar: PendaftarPilihanProdi,
   body: PilihanProdiBody,
   currentIdProgramStudi?: string,
   currentId?: string,
): Promise<Record<string, string>> => {
   const id_program_studi = body.id_program_studi;

   if (id_program_studi !== currentIdProgramStudi) {
      const dibuka = await isProgramStudiDibukaRepository(prisma, {
         id_periode_pendaftaran: pendaftar.id_periode_pendaftaran,
         id_jenis_program_periode_pendaftaran: pendaftar.id_jenis_program_periode_pendaftaran,
         id_program_studi,
      });
      if (!dibuka) return { id_program_studi: "Program studi tidak dibuka pada periode dan jenis program pendaftar." };
   }

   const dipilih = await isProgramStudiDipilihRepository(prisma, { id_pendaftar: pendaftar.id, id_program_studi, excludeId: currentId });
   if (dipilih) return { id_program_studi: "Program studi sudah dipilih pada pilihan lain." };

   return {};
};

const pilihanProdiNotFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data pilihan program studi tidak ditemukan.",
   });

export const getAllPilihanProdiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as PilihanProdiQuery;

   const take = Number(query.limit) || 25;
   const filter = {
      take,
      skip: take * (Number(query.page) || 0),
      id_pendaftar: query.id_pendaftar,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllPilihanProdiRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailPilihanProdiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pilihan_prodi_pendaftar: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailPilihanProdiRepository(prisma, params.id_pilihan_prodi_pendaftar),
   });

   if (!data) return pilihanProdiNotFound(reply);

   return reply.send({
      success: true,
      data,
   });
};

export const createPilihanProdiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as PilihanProdiCreateBody;

   const pendaftar = await getPendaftarOfPilihanProdiRepository(prisma, body.id_pendaftar);
   if (!pendaftar) return validationFailed(reply, { id_pendaftar: "Pendaftar tidak ditemukan." });

   // Batas maksimal dari jenis program pendaftar; diperiksa ulang di dalam transaksi saat simpan.
   const jumlahPilihan = Number(pendaftar.jenis_program_periode_pendaftaran.jumlah_pilihan);

   const errors = await validatePilihanProdiBody(prisma, pendaftar, body);
   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   let created: Awaited<ReturnType<typeof createPilihanProdiRepository>>;

   try {
      created = await createPilihanProdiRepository(
         prisma,
         {
            ...toPilihanProdiPayload(body, request),
            id_pendaftar: pendaftar.id,
            id_periode_pendaftaran: pendaftar.id_periode_pendaftaran,
         },
         jumlahPilihan,
      );
   } catch (error) {
      return handleForeignKey(error, reply);
   }

   if (!created) {
      return validationFailed(reply, {
         id_program_studi: `Jumlah pilihan program studi sudah mencapai batas maksimal ${jumlahPilihanLabel(jumlahPilihan)}.`,
      });
   }

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
      data: created,
   });
};

export const updatePilihanProdiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pilihan_prodi_pendaftar: string };
   const body = request.body as PilihanProdiBody;

   const current = await getPilihanProdiOwnerRepository(prisma, params.id_pilihan_prodi_pendaftar);
   if (!current) return pilihanProdiNotFound(reply);

   const errors = await validatePilihanProdiBody(
      prisma,
      current.pendaftar,
      body,
      current.id_program_studi,
      params.id_pilihan_prodi_pendaftar,
   );
   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   let updated: number;

   try {
      updated = await updatePilihanProdiRepository(prisma, params.id_pilihan_prodi_pendaftar, toPilihanProdiPayload(body, request));
   } catch (error) {
      return handleForeignKey(error, reply);
   }

   if (updated === 0) return pilihanProdiNotFound(reply);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deletePilihanProdiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pilihan_prodi_pendaftar: string };

   const deleted = await deletePilihanProdiRepository(prisma, params.id_pilihan_prodi_pendaftar);

   if (deleted.status === "not_found") return pilihanProdiNotFound(reply);
   if (deleted.status === "minimal") {
      return reply.status(400).send({
         success: false,
         message: `Pilihan tidak dapat dihapus. Jenis program pendaftar mewajibkan minimal ${jumlahPilihanLabel(deleted.wajib)}; ubah pilihan ini bila ingin mengganti program studi.`,
      });
   }

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

/**
 * Urut ulang pilihan program studi. `urutan` wajib berisi tepat semua id pilihan milik pendaftar
 * (tidak kurang, tidak lebih) agar nomor pilihan tetap 1..n tanpa celah atau dobel.
 */
export const updateUrutanPilihanProdiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as { id_pendaftar: string; urutan: string[] };

   const tersimpan = await getIdPilihanProdiOfPendaftarRepository(prisma, body.id_pendaftar);
   if (tersimpan.length === 0) return pilihanProdiNotFound(reply);

   const idTersimpan = new Set(tersimpan);
   const lengkap = body.urutan.length === idTersimpan.size && body.urutan.every((id) => idTersimpan.has(id));
   if (!lengkap) {
      return validationFailed(reply, {
         urutan: "Urutan harus berisi semua pilihan program studi milik pendaftar ini. Muat ulang data lalu coba lagi.",
      });
   }

   await updateUrutanPilihanProdiRepository(prisma, {
      id_pendaftar: body.id_pendaftar,
      urutan: body.urutan,
      user_modified: request.user?.preferred_username,
   });

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Urutan pilihan berhasil diperbaharui.",
   });
};

export type OrangTuaBody = {
   nik?: string | null;
   nama: string;
   tanggal_lahir: string;
   id_pendidikan: number;
   id_pekerjaan: number;
   id_penghasilan: number;
   id_kebutuhan_khusus?: number | null;
};

export type WaliBody = {
   nama: string;
   tanggal_lahir?: string | null;
   id_pendidikan?: number | null;
   id_pekerjaan?: number | null;
   id_penghasilan?: number | null;
};

const LABEL_KELUARGA: Record<JenisKeluarga, string> = { ayah: "ayah", ibu: "ibu", wali: "wali" };

/**
 * `id_kebutuhan_khusus` orang tua adalah bitmask gabungan jenis dasar. Tabel `kebutuhan_khusus` hanya memuat gabungan
 * yang sah: C tidak bersama C1, D tidak bersama D1, dan "Lainnya" (65535) berdiri sendiri.
 */
export const pesanKebutuhanKhususTidakSah = (id?: number | null) => {
   if (!id || id === ID_KEBUTUHAN_KHUSUS_LAINNYA) return undefined;

   const bentrok = KEBUTUHAN_KHUSUS_EKSKLUSIF.some(([a, b]) => (id & a) !== 0 && (id & b) !== 0);

   return bentrok ? "Tingkat ringan dan sedang untuk jenis yang sama tidak boleh dipilih bersamaan." : undefined;
};

const numberOrNull = (value?: number | null) => (value == null ? null : Number(value));

/** Kolom wajib sudah dijamin JSON schema masing-masing jenis (orang tua: pekerjaan dan penghasilan wajib). */
export const toKeluargaPayload = (jenis: JenisKeluarga, body: OrangTuaBody | WaliBody, request: FastifyRequest): KeluargaPayload => {
   const user_modified = request.user?.preferred_username;

   if (jenis === "wali") {
      const wali = body as WaliBody;
      return {
         jenis,
         data: {
            nama: wali.nama.trim(),
            tanggal_lahir: wali.tanggal_lahir ? new Date(wali.tanggal_lahir) : null,
            id_pendidikan: numberOrNull(wali.id_pendidikan),
            id_pekerjaan: numberOrNull(wali.id_pekerjaan),
            id_penghasilan: numberOrNull(wali.id_penghasilan),
            user_modified,
         },
      };
   }

   const orangTua = body as OrangTuaBody;
   const data = {
      nik: textOrNull(orangTua.nik),
      nama: orangTua.nama.trim(),
      tanggal_lahir: new Date(orangTua.tanggal_lahir),
      id_pendidikan: Number(orangTua.id_pendidikan),
      id_pekerjaan: Number(orangTua.id_pekerjaan),
      id_penghasilan: Number(orangTua.id_penghasilan),
      id_kebutuhan_khusus: Number(orangTua.id_kebutuhan_khusus ?? 0),
      user_modified,
   };

   return { jenis, data };
};

/**
 * Cache GET `/keluarga/:id_pendaftar` dihapus setelah simpan. Path simpan `/keluarga/{jenis}/:id_pendaftar`
 * berbeda dengan path GET, jadi segmen jenis dibuang dulu.
 */
const forgetKeluarga = async (request: FastifyRequest) => {
   const pathname = new URL(request.url, "http://localhost").pathname.replace(/\/(ayah|ibu|wali)\/([^/]+)$/, "/$2");

   await forgetByPattern(`GET:${pathname}*`);
};

export const getKeluargaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pendaftar: string };

   if (!(await isPendaftarAdaRepository(prisma, params.id_pendaftar))) return notFound(reply);

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getKeluargaRepository(prisma, params.id_pendaftar),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const upsertKeluargaService =
   (jenis: JenisKeluarga) => async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
      const params = request.params as { id_pendaftar: string };
      const body = request.body as OrangTuaBody | WaliBody;

      if (body.tanggal_lahir && body.tanggal_lahir > (DateHelper.toISODate(new Date()) ?? "")) {
         return validationFailed(reply, { tanggal_lahir: "Tanggal lahir tidak boleh setelah hari ini." });
      }

      const pesanKebutuhanKhusus = jenis === "wali" ? undefined : pesanKebutuhanKhususTidakSah((body as OrangTuaBody).id_kebutuhan_khusus);
      if (pesanKebutuhanKhusus) return validationFailed(reply, { id_kebutuhan_khusus: pesanKebutuhanKhusus });

      // wali_pendaftar tidak punya FK ke pendaftar, jadi keberadaan pendaftar diperiksa di sini.
      if (!(await isPendaftarAdaRepository(prisma, params.id_pendaftar))) return notFound(reply);

      try {
         await upsertKeluargaRepository(prisma, params.id_pendaftar, toKeluargaPayload(jenis, body, request));
      } catch (error) {
         return handleForeignKey(error, reply);
      }

      await forgetKeluarga(request);

      return reply.send({
         success: true,
         message: `Data ${LABEL_KELUARGA[jenis]} berhasil disimpan.`,
      });
   };

type PendidikanBody = {
   id_jenjang_pend: number;
   id_wilayah: string;
   id_jenis_institusi: string;
   nisn: string;
   tahun_lulus: number;
   id_sekolah?: string | null;
   nama_jurusan?: string | null;
   nilai_un?: string | null;
   id_all_pt?: string | null;
   id_all_prodi?: string | null;
   nim?: string | null;
   ipk?: number | null;
   sks?: number | null;
};

/** Kode jenjang pendidikan tinggi PDDikti (D1 s.d. S3 Terapan); di luar rentang ini dianggap pendidikan sekolah. */
const isJenjangPerguruanTinggi = (id_jenjang_pend: number) => id_jenjang_pend >= 20 && id_jenjang_pend < 90;

/** String opsional kosong disimpan sebagai `null`. */
const nullableText = (value: string | null | undefined) => {
   const trimmed = value?.trim();
   return trimmed ? trimmed : null;
};

/** NISN kosong (`0000000000`) hanya untuk periode pendaftaran pascasarjana. */
const NISN_KOSONG = "0000000000";
const TINGKAT_BOLEH_NISN_KOSONG = ["S2", "S3"];

const nullableNumber = (value: number | null | undefined) => (value === null || value === undefined ? null : value);

/** Opsi form pendidikan disaring menurut tingkat studi periode pendaftaran pendaftar. */
export const getPendidikanFormOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pendaftar: string };

   const diterima = await getJenjangDiterimaRepository(prisma, params.id_pendaftar);
   if (!diterima) return notFound(reply);

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => ({
         tingkat_pend: diterima.tingkat_pend,
         ...(await getPendidikanFormOptionsRepository(prisma, diterima.id_jenjang_pend)),
      }),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getPendidikanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pendaftar: string };

   if (!(await isPendaftarAdaRepository(prisma, params.id_pendaftar))) return notFound(reply);

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getPendidikanRepository(prisma, params.id_pendaftar),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const upsertPendidikanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pendaftar: string };
   const body = request.body as PendidikanBody;

   const diterima = await getJenjangDiterimaRepository(prisma, params.id_pendaftar);
   if (!diterima) return notFound(reply);

   if (!diterima.id_jenjang_pend.includes(body.id_jenjang_pend)) {
      return validationFailed(reply, {
         id_jenjang_pend: `Jenjang pendidikan tidak diterima untuk periode pendaftaran jenjang ${diterima.tingkat_pend.jenjang}.`,
      });
   }

   const jenjangJenisInstitusi = await getJenjangOfJenisInstitusiRepository(prisma, body.id_jenis_institusi);
   if (jenjangJenisInstitusi === null) {
      return validationFailed(reply, { id_jenis_institusi: "Jenis institusi tidak ditemukan." });
   }
   if (jenjangJenisInstitusi !== body.id_jenjang_pend) {
      return validationFailed(reply, { id_jenis_institusi: "Jenis institusi tidak sesuai dengan jenjang pendidikan yang dipilih." });
   }

   if (body.nisn.trim() === NISN_KOSONG && !TINGKAT_BOLEH_NISN_KOSONG.includes(diterima.tingkat_pend.jenjang)) {
      return validationFailed(reply, { nisn: "NISN 0000000000 hanya boleh untuk periode pendaftaran jenjang S2 dan S3." });
   }

   const tahunSekarang = new Date().getFullYear();
   if (body.tahun_lulus > tahunSekarang) {
      return validationFailed(reply, { tahun_lulus: `Tahun lulus tidak boleh melebihi ${tahunSekarang}.` });
   }
   // Adapter pg bisa mengembalikan kolom DATE sebagai string "YYYY-MM-DD", bukan Date.
   const tahunLahir = diterima.tanggal_lahir
      ? Number(String(diterima.tanggal_lahir instanceof Date ? diterima.tanggal_lahir.toISOString() : diterima.tanggal_lahir).slice(0, 4))
      : null;
   if (tahunLahir !== null && body.tahun_lulus < tahunLahir) {
      return validationFailed(reply, { tahun_lulus: `Tahun lulus tidak boleh sebelum tahun lahir (${tahunLahir}).` });
   }

   const perguruanTinggi = isJenjangPerguruanTinggi(body.id_jenjang_pend);
   if (!perguruanTinggi) {
      const kosong: Record<string, string> = {};
      if (!nullableText(body.id_sekolah)) kosong.id_sekolah = "Sekolah asal wajib dipilih.";
      if (!nullableText(body.nama_jurusan)) kosong.nama_jurusan = "Jurusan wajib diisi.";
      if (!nullableText(body.nilai_un)) kosong.nilai_un = "Nilai UN wajib diisi.";
      if (Object.keys(kosong).length > 0) return validationFailed(reply, kosong);
   } else {
      const kosong: Record<string, string> = {};
      if (!nullableText(body.id_all_pt)) kosong.id_all_pt = "Perguruan tinggi asal wajib dipilih.";
      if (!nullableText(body.id_all_prodi)) kosong.id_all_prodi = "Program studi asal wajib dipilih.";
      if (!nullableText(body.nim)) kosong.nim = "NIM wajib diisi.";
      if (body.ipk === null || body.ipk === undefined) kosong.ipk = "IPK wajib diisi.";
      if (body.sks === null || body.sks === undefined) kosong.sks = "Jumlah SKS wajib diisi.";
      if (Object.keys(kosong).length > 0) return validationFailed(reply, kosong);
   }
   const idAllPt = perguruanTinggi ? nullableText(body.id_all_pt) : null;
   const idAllProdi = perguruanTinggi ? nullableText(body.id_all_prodi) : null;

   if (idAllProdi) {
      if (!idAllPt) return validationFailed(reply, { id_all_pt: "Pilih perguruan tinggi asal terlebih dahulu." });

      const ptProdi = await getPerguruanTinggiOfProdiRepository(prisma, idAllProdi);
      if (ptProdi === null) return validationFailed(reply, { id_all_prodi: "Program studi tidak ditemukan." });
      if (ptProdi !== idAllPt) {
         return validationFailed(reply, { id_all_prodi: "Program studi tidak sesuai dengan perguruan tinggi yang dipilih." });
      }
   }

   try {
      // Kolom kelompok jenjang yang tidak dipilih dikosongkan agar data lama tidak tertinggal saat jenjang diganti.
      await upsertPendidikanRepository(prisma, params.id_pendaftar, {
         id_jenjang_pend: Number(body.id_jenjang_pend),
         id_wilayah: body.id_wilayah.trim(),
         id_jenis_institusi: body.id_jenis_institusi,
         nisn: body.nisn.trim(),
         tahun_lulus: Number(body.tahun_lulus),
         id_sekolah: perguruanTinggi ? null : nullableText(body.id_sekolah),
         nama_jurusan: perguruanTinggi ? null : nullableText(body.nama_jurusan),
         nilai_un: perguruanTinggi ? null : nullableText(body.nilai_un),
         id_all_pt: idAllPt,
         id_all_prodi: idAllProdi,
         nim: perguruanTinggi ? nullableText(body.nim) : null,
         ipk: perguruanTinggi ? nullableNumber(body.ipk) : null,
         sks: perguruanTinggi ? nullableNumber(body.sks) : null,
         user_modified: request.user?.preferred_username,
      });
   } catch (error) {
      return handleForeignKey(error, reply);
   }

   // Path simpan sama dengan path GET `/pendidikan/:id_pendaftar`.
   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data pendidikan berhasil disimpan.",
   });
};

export const cariSekolahService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { query } = request.query as { query: string };

   return reply.send({
      success: true,
      data: await cariSekolahRepository(prisma, query.trim()),
   });
};

export const cariPerguruanTinggiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { query } = request.query as { query: string };

   return reply.send({
      success: true,
      data: await cariPerguruanTinggiRepository(prisma, query.trim()),
   });
};

export const getProdiPerguruanTinggiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_all_pt: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getProdiPerguruanTinggiRepository(prisma, params.id_all_pt),
   });

   return reply.send({
      success: true,
      data,
   });
};
