import type { FastifyReply, FastifyRequest } from "fastify";
import { Prisma, PrismaClient } from "../../../../../generated/prisma/client";
import { DateHelper } from "../../../helpers/date";
import { forgetByPattern } from "../../../helpers/redis/cache";
import { POLA_CACHE_KELULUSAN } from "../../kelulusan/aturan";
import { bacaPesertaNasional, templatPesertaNasional } from "../../klaim-nasional/excel";
import { getJenisProgramKlaimRepository, getNomorUjianNasionalRepository, getProdiPerKodeRepository } from "./repository";

type Handler = (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => Promise<unknown>;
type Params = { id_jenis_program_periode_pendaftaran: string };
type QueryImpor = { simpan?: boolean };
type QueryDaftar = { page?: number; limit?: number; search?: string; status?: "terklaim" | "belum" };

const UKURAN_IMPOR_MAKS = 2 * 1024 * 1024;
const uuid = { type: "string", format: "uuid" } as const;
const paramsJenisProgram = {
   type: "object",
   required: ["id_jenis_program_periode_pendaftaran"],
   properties: { id_jenis_program_periode_pendaftaran: uuid },
};

/** Schema route peserta lulus nasional per jenis program periode. */
export const schemaPesertaNasional = {
   jenisProgram: { params: paramsJenisProgram },
   impor: {
      params: paramsJenisProgram,
      querystring: { type: "object", properties: { simpan: { type: "boolean", default: false } } },
   },
   daftar: {
      params: paramsJenisProgram,
      querystring: {
         type: "object",
         properties: {
            page: { type: "integer", minimum: 0, default: 0 },
            limit: { type: "integer", minimum: 1, maximum: 200, default: 25 },
            search: { type: "string", maxLength: 100 },
            status: { type: "string", enum: ["terklaim", "belum"] },
         },
      },
   },
   hapus: {
      params: {
         type: "object",
         required: ["id_jenis_program_periode_pendaftaran", "id"],
         properties: { id_jenis_program_periode_pendaftaran: uuid, id: uuid },
      },
   },
};

const gagal = (reply: FastifyReply, status: number, message: string, extra: Record<string, unknown> = {}) =>
   reply.status(status).send({ success: false, message, ...extra });
const lupakanCache = async () => {
   await Promise.all(POLA_CACHE_KELULUSAN.map((pola) => forgetByPattern(pola)));
};

const muatJenisProgram = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_jenis_program_periode_pendaftaran: id } = request.params as Params;
   const jpp = await getJenisProgramKlaimRepository(prisma, id);
   if (!jpp) return gagal(reply, 404, "Jenis program periode tidak ditemukan."), null;
   return jpp;
};

/** Templat Excel kosong untuk impor peserta lulus nasional. */
export const templatPesertaNasionalService: Handler = async (prisma, request, reply) => {
   if (!(await muatJenisProgram(prisma, request, reply))) return reply;
   const buffer = await templatPesertaNasional();
   return reply
      .header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
      .header("Content-Disposition", 'attachment; filename="peserta-lulus-nasional.xlsx"')
      .header("Cache-Control", "private, no-store")
      .send(buffer);
};

/**
 * Impor peserta lulus nasional dari .xlsx. `simpan=false` hanya memeriksa (pratinjau); `simpan=true` menyimpan bila
 * semua baris sah, dan menetapkan kelulusan jenis program bila belum, dalam satu transaksi.
 */
export const imporPesertaNasionalService: Handler = async (prisma, request, reply) => {
   const jpp = await muatJenisProgram(prisma, request, reply);
   if (!jpp) return reply;
   if (jpp.periode_pendaftaran.khusus_klaim !== "IYA") return gagal(reply, 409, "Periode ini bukan periode khusus klaim; impor peserta nasional tidak tersedia.");
   if (!request.isMultipart()) return gagal(reply, 400, "Pilih berkas Excel (.xlsx) yang akan diimpor.");

   const file = await request.file({ limits: { fileSize: UKURAN_IMPOR_MAKS } });
   if (!file) return gagal(reply, 400, "Pilih berkas Excel (.xlsx) yang akan diimpor.");

   let buffer: Buffer;
   try {
      buffer = await file.toBuffer();
   } catch (error) {
      if ((error as { code?: string }).code === "FST_REQ_FILE_TOO_LARGE") return gagal(reply, 400, "Ukuran berkas impor maksimal 2 MB.");
      throw error;
   }

   const { simpan } = request.query as QueryImpor;
   const user = request.user?.preferred_username ?? null;

   const hasil = await prisma
      .$transaction(
         async (tx) => {
            const [prodiPerKode, nomorAda] = await Promise.all([
               getProdiPerKodeRepository(tx, jpp.id),
               getNomorUjianNasionalRepository(tx, jpp.id_periode_pendaftaran),
            ]);
            let hasilBaca;
            try {
               hasilBaca = await bacaPesertaNasional(buffer, { prodiPerKode, nomorAda });
            } catch {
               return { status: "bukan_excel" } as const;
            }
            if (!hasilBaca.ok) return { status: "galat", galat: hasilBaca.galat } as const;
            if (hasilBaca.data.length === 0) return { status: "kosong" } as const;
            if (!simpan) return { status: "pratinjau", jumlah: hasilBaca.data.length } as const;

            await tx.peserta_lulus_nasional.createMany({
               data: hasilBaca.data.map((d) => ({
                  id_periode_pendaftaran: jpp.id_periode_pendaftaran,
                  id_jenis_program_periode_pendaftaran: jpp.id,
                  nomor_ujian: d.nomor_ujian,
                  nama: d.nama,
                  tanggal_lahir: new Date(`${d.tanggal_lahir}T00:00:00.000Z`),
                  nama_ibu: d.nama_ibu,
                  nama_ibu_normal: d.nama_ibu_normal,
                  id_program_studi: d.id_program_studi,
                  nisn: d.nisn,
                  user_modified: user,
               })),
            });
            // Hanya bila masih null: penetapan yang sudah ada tidak ditimpa.
            await tx.jenis_program_periode_pendaftaran.updateMany({
               where: { id: jpp.id, kelulusan_ditetapkan_pada: null },
               data: { kelulusan_ditetapkan_pada: new Date(), kelulusan_ditetapkan_oleh: user },
            });
            return { status: "tersimpan", jumlah: hasilBaca.data.length } as const;
         },
         { timeout: 60_000 },
      )
      .catch((error: unknown) => {
         if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return { status: "bentrok" } as const;
         throw error;
      });

   switch (hasil.status) {
      case "bukan_excel":
         return gagal(reply, 400, "Berkas bukan Excel (.xlsx) yang dapat dibaca.");
      case "bentrok":
         return gagal(reply, 409, "Nomor ujian sudah terdaftar pada periode ini; muat ulang lalu coba lagi.");
      case "kosong":
         return gagal(reply, 422, "Tidak ada baris data di berkas.", { galat: [] });
      case "galat":
         if (!simpan) return reply.send({ success: true, simpan: false, jumlah: 0, galat: hasil.galat, message: `${hasil.galat.length} baris bermasalah.` });
         return gagal(reply, 422, "Impor dibatalkan; perbaiki baris berikut.", { galat: hasil.galat });
      case "pratinjau":
         return reply.send({ success: true, simpan: false, jumlah: hasil.jumlah, galat: [], message: `${hasil.jumlah} baris siap diimpor.` });
      case "tersimpan":
         await lupakanCache();
         return reply.send({ success: true, simpan: true, jumlah: hasil.jumlah, galat: [], message: `${hasil.jumlah} peserta diimpor.` });
   }
};

/** Daftar peserta nasional jenis program, dengan status klaim. */
export const getPesertaNasionalService: Handler = async (prisma, request, reply) => {
   const jpp = await muatJenisProgram(prisma, request, reply);
   if (!jpp) return reply;
   const q = request.query as QueryDaftar;
   const take = q.limit || 25;
   const search = q.search?.trim();
   const where: Prisma.peserta_lulus_nasionalWhereInput = {
      id_jenis_program_periode_pendaftaran: jpp.id,
      ...(q.status === "terklaim" ? { id_pendaftar: { not: null } } : q.status === "belum" ? { id_pendaftar: null } : {}),
      ...(search ? { OR: [{ nomor_ujian: { contains: search, mode: "insensitive" } }, { nama: { contains: search, mode: "insensitive" } }] } : {}),
   };
   const [total, rows] = await Promise.all([
      prisma.peserta_lulus_nasional.count({ where }),
      prisma.peserta_lulus_nasional.findMany({
         where,
         take,
         skip: take * (q.page || 0),
         orderBy: [{ nomor_ujian: "asc" }],
         select: {
            id: true,
            nomor_ujian: true,
            nama: true,
            tanggal_lahir: true,
            nama_ibu: true,
            nisn: true,
            id_pendaftar: true,
            diklaim_pada: true,
            program_studi: { select: { kode: true, nama: true } },
         },
      }),
   ]);
   const data = rows.map(({ program_studi, tanggal_lahir, id_pendaftar, ...r }) => ({
      ...r,
      tanggal_lahir: DateHelper.toISODate(tanggal_lahir),
      kode_prodi: program_studi.kode,
      nama_prodi: program_studi.nama,
      terklaim: id_pendaftar !== null,
      id_pendaftar,
   }));
   return reply.send({ success: true, data, total });
};

/** Hapus satu baris peserta nasional yang belum diklaim. */
export const hapusPesertaNasionalService: Handler = async (prisma, request, reply) => {
   const jpp = await muatJenisProgram(prisma, request, reply);
   if (!jpp) return reply;
   const { id } = request.params as Params & { id: string };
   const row = await prisma.peserta_lulus_nasional.findFirst({
      where: { id, id_jenis_program_periode_pendaftaran: jpp.id },
      select: { id: true, id_pendaftar: true },
   });
   if (!row) return gagal(reply, 404, "Data peserta nasional tidak ditemukan.");
   if (row.id_pendaftar) return gagal(reply, 409, "Peserta sudah diklaim dan tidak dapat dihapus.");
   // Syarat id_pendaftar null diulang di DELETE agar klaim yang menyela tidak ikut terhapus.
   const { count } = await prisma.peserta_lulus_nasional.deleteMany({ where: { id: row.id, id_pendaftar: null } });
   if (count === 0) return gagal(reply, 409, "Peserta sudah diklaim dan tidak dapat dihapus.");
   await lupakanCache();
   return reply.send({ success: true, message: "Peserta nasional dihapus." });
};
