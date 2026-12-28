import { randomUUID } from "node:crypto";
import { FastifyReply, FastifyRequest } from "fastify";
import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { querystring } from "../../../common/schema";
import { alasanTolakSeleksi } from "../../klaim-nasional/aturan";
import { forgetByPattern, forgetByRequest, remember } from "../../../helpers/redis/cache";
import { buildCacheKey, buildCachePattern } from "../../../helpers/redis/cache-key";
import { antrekanEmail } from "../../notifikasi/outbox";
import {
   jumlahPesertaJadwalRepository,
   PESAN_JADWAL_PUNYA_PESERTA,
   type JadwalSeleksiPendaftaranDataPayload,
} from "../periode-pendaftaran/repository";
import { jadwalSeleksiSudahAda, validationFailed } from "../periode-pendaftaran/service";
import {
   createRepository,
   deleteRepository,
   getAllRepository,
   getByIdRepository,
   getFormOptionsRepository,
   getReferensiRepository,
   updateRepository,
} from "./repository";

type JadwalSeleksiQuery = querystring & {
   id_periode_pendaftaran?: string;
   id_jenis_seleksi?: string;
   id_jenis_program_periode_pendaftaran?: string;
};

type JadwalSeleksiParams = { id_jadwal_seleksi_pendaftaran: string };

type JadwalSeleksiBody = {
   id_periode_pendaftaran: string;
   id_seleksi_pendaftaran: string;
   id_jenis_program_periode_pendaftaran: string;
   tanggal_mulai: string;
   tanggal_selesai: string;
   jam_mulai: string;
   jam_selesai: string;
};

const normalizeJam = (value: string) => (value.length === 5 ? `${value}:00` : value);

/** Kolom `@db.Time` disimpan Prisma sebagai Date; hanya bagian jam (UTC) yang dipakai. */
const toTime = (value: string) => new Date(`1970-01-01T${normalizeJam(value)}Z`);

const toPayload = (body: JadwalSeleksiBody, username: string | undefined): JadwalSeleksiPendaftaranDataPayload => ({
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
 * - Tahapan seleksi dan jenis program harus terdaftar pada periode yang sama. Ruang diatur di halaman Ruang & Peserta.
 * - Satu tahapan seleksi hanya boleh punya satu jadwal per jenis program dalam periode.
 * - Tanggal selesai tidak sebelum tanggal mulai; pada hari yang sama, jam selesai harus setelah jam mulai.
 */
const validate = async (prisma: PrismaClient, body: JadwalSeleksiBody, excludeId?: string) => {
   const referensi = await getReferensiRepository(prisma, body.id_periode_pendaftaran, excludeId);
   const errors: Record<string, string> = {};

   if (!referensi.seleksi.has(body.id_seleksi_pendaftaran)) {
      errors.id_seleksi_pendaftaran = "Tahapan seleksi tidak terdaftar pada periode pendaftaran ini.";
   } else if (referensi.seleksiTerjadwal.has(`${body.id_seleksi_pendaftaran}|${body.id_jenis_program_periode_pendaftaran}`)) {
      errors.id_seleksi_pendaftaran = jadwalSeleksiSudahAda;
   }

   if (!referensi.jenisProgram.has(body.id_jenis_program_periode_pendaftaran)) {
      errors.id_jenis_program_periode_pendaftaran = "Jenis program tidak terdaftar pada periode pendaftaran ini.";
   }

   if (body.tanggal_selesai < body.tanggal_mulai) {
      errors.tanggal_selesai = "Tanggal selesai tidak boleh sebelum tanggal mulai.";
   } else if (body.tanggal_selesai === body.tanggal_mulai && normalizeJam(body.jam_selesai) <= normalizeJam(body.jam_mulai)) {
      errors.jam_selesai = "Jam selesai harus setelah jam mulai.";
   }

   return errors;
};

const notFound = (reply: FastifyReply) =>
   reply.status(404).send({
      success: false,
      message: "Data jadwal seleksi tidak ditemukan.",
   });

/** Pelanggaran unique (P2002) dan foreign key (P2003) dikembalikan sebagai respons 409; error lain dilempar ulang. */
const handleConflict = (error: unknown, reply: FastifyReply) => {
   if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return reply.status(409).send({
         success: false,
         message: jadwalSeleksiSudahAda,
      });
   }

   if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return reply.status(409).send({
         success: false,
         message: "Periode, tahapan seleksi, atau jenis program yang dipilih tidak ditemukan.",
      });
   }

   throw error;
};

/**
 * Jadwal seleksi juga tampil di bawah `/periode-pendaftaran` (tab jadwal seleksi) dan `/seleksi-pendaftaran`,
 * jadi cache GET kedua modul itu ikut dihapus selain cache modul ini.
 */
const forgetCache = async (request: FastifyRequest) => {
   await forgetByRequest(request, true);

   const pattern = buildCachePattern(request);

   await Promise.all(
      ["/periode-pendaftaran", "/seleksi-pendaftaran"].map(
         async (prefix) => await forgetByPattern(`${pattern.replace(/\/jadwal-seleksi.*$/, prefix)}*`),
      ),
   );
};

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as JadwalSeleksiQuery;

   const take = Number(query.limit) || 25;
   const filter = {
      take,
      skip: take * (Number(query.page) || 0),
      search: query.search?.trim() || undefined,
      id_periode_pendaftaran: query.id_periode_pendaftaran || undefined,
      id_jenis_seleksi: query.id_jenis_seleksi || undefined,
      id_jenis_program_periode_pendaftaran: query.id_jenis_program_periode_pendaftaran || undefined,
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

export const getByIdService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as JadwalSeleksiParams;

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getByIdRepository(prisma, params.id_jadwal_seleksi_pendaftaran),
   });

   if (!data) return notFound(reply);

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as JadwalSeleksiBody;

   const periode = await prisma.periode_pendaftaran.findUnique({ where: { id: body.id_periode_pendaftaran }, select: { khusus_klaim: true } });
   const tolak = periode ? alasanTolakSeleksi(periode) : null;
   if (tolak) return reply.status(409).send({ success: false, message: tolak });

   const errors = await validate(prisma, body);
   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   try {
      await createRepository(prisma, toPayload(body, request.user?.preferred_username));
   } catch (error) {
      return handleConflict(error, reply);
   }

   await forgetCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as JadwalSeleksiParams;
   const body = request.body as JadwalSeleksiBody;

   const errors = await validate(prisma, body, params.id_jadwal_seleksi_pendaftaran);
   if (Object.keys(errors).length > 0) return validationFailed(reply, errors);

   // Peserta ditempatkan menurut periode dan jenis program jadwal; keduanya tidak boleh diganti selama ada penempatan.
   const pesertaTerdampak = await jumlahPesertaJadwalRepository(prisma, {
      id: params.id_jadwal_seleksi_pendaftaran,
      OR: [
         { id_jenis_program_periode_pendaftaran: { not: body.id_jenis_program_periode_pendaftaran } },
         { id_periode_pendaftaran: { not: body.id_periode_pendaftaran } },
      ],
   });
   if (pesertaTerdampak) return reply.status(409).send({ success: false, message: PESAN_JADWAL_PUNYA_PESERTA });

   const eventId = randomUUID();
   let updated: number;

   try {
      updated = await prisma.$transaction(async (tx) => {
         const count = await updateRepository(tx, params.id_jadwal_seleksi_pendaftaran, toPayload(body, request.user?.preferred_username));
         if (count === 0) return count;

         const [jadwal, peserta] = await Promise.all([
            tx.jadwal_seleksi_pendaftaran.findUnique({
               where: { id: params.id_jadwal_seleksi_pendaftaran },
               select: { seleksi_pendaftaran: { select: { jenis_seleksi: { select: { nama: true } } } } },
            }),
            tx.peserta_ruang_seleksi.findMany({
               where: { id_jadwal_seleksi_pendaftaran: params.id_jadwal_seleksi_pendaftaran },
               select: {
                  id_pendaftar: true,
                  ruang_jadwal_seleksi: { select: { ruang_kuliah: { select: { kode: true, nama: true } } } },
               },
            }),
         ]);

         await antrekanEmail(
            tx,
            peserta.map(({ id_pendaftar, ruang_jadwal_seleksi }) => ({
               jenis: "jadwal_seleksi_diperbarui",
               id_pendaftar,
               nama_tahap: jadwal?.seleksi_pendaftaran.jenis_seleksi.nama ?? "Seleksi",
               tanggal_mulai: body.tanggal_mulai,
               tanggal_selesai: body.tanggal_selesai,
               jam_mulai: body.jam_mulai,
               jam_selesai: body.jam_selesai,
               ruang: [ruang_jadwal_seleksi.ruang_kuliah.kode, ruang_jadwal_seleksi.ruang_kuliah.nama].filter(Boolean).join(" — "),
               event_key: `jadwal-seleksi:${eventId}:${id_pendaftar}`,
            })),
         );
         return count;
      });
   } catch (error) {
      return handleConflict(error, reply);
   }

   if (updated === 0) return notFound(reply);

   await forgetCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as JadwalSeleksiParams;

   if (await jumlahPesertaJadwalRepository(prisma, { id: params.id_jadwal_seleksi_pendaftaran })) {
      return reply.status(409).send({ success: false, message: PESAN_JADWAL_PUNYA_PESERTA });
   }

   const deleted = await deleteRepository(prisma, params.id_jadwal_seleksi_pendaftaran);

   if (deleted === 0) return notFound(reply);

   await forgetCache(request);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};
