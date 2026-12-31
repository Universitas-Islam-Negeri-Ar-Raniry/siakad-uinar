import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { ProposalTugasAkhirPayload } from "../../../../../types/proposal_tugas_akhir";
import { sanitizeNumericString, sanitizeString } from "../../../../common/helper";
import { StatusProposalTugasAkhir } from "../../../../../types/status_proposal_tugas_akhir";
import {
   createBimbinganProposalRepository,
   deleteRepository,
   getAllRepository,
   getBimbinganProposalRepository,
   getCariMahasiswaRepository,
   getDetailRepository,
   getPeriodeAktifRepository,
   getSyaratUjianRepository,
   putuskanProposalRepository,
   submitRepository,
} from "./repository";
import { encode } from "html-entities";
import { querystring } from "../../../../common/querystring";
import { forgetByPattern, forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { PembimbingProposalPayload } from "../../../../../types/pembimbing_proposal";
import { DateHelper } from "../../../../common/date";

const CACHE_PATTERN = "GET:/perkuliahan/proposal-tugas-akhir/daftar*";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & { status?: StatusProposalTugasAkhir | "" };

   const filter = {
      take: Number(query.limit) ?? 25,
      skip: Number(query.page) * Number(query.limit) || 0,
      search: sanitizeString(query.search) ?? "",
      status: query.status || undefined,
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
   const body = request.body as ProposalTugasAkhirPayload;
   const username = request.user?.preferred_username;

   await submitRepository(prisma, {
      id_riwayat_pendidikan: body.id_riwayat_pendidikan,
      tanggal_pengajuan: new Date(body.tanggal_pengajuan),
      topik: sanitizeString(body.topik) ?? "",
      topik_en: sanitizeString(body.topik_en) ?? "",
      judul: sanitizeString(body.judul) ?? "",
      judul_en: sanitizeString(body.judul_en) ?? "",
      status: body.status as StatusProposalTugasAkhir,
      abstrak: encode(sanitizeString(body.abstrak) ?? ""),
      user_modified: username,
   });

   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const putuskanProposalService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_proposal_tugas_akhir: string };
   const body = request.body as { status: StatusProposalTugasAkhir; catatan?: string | null };
   const catatan = body.catatan?.trim() || null;

   if (body.status !== "AKTIF" && !catatan) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: { catatan: "Catatan wajib diisi agar mahasiswa tahu alasannya." },
      });
   }

   const tersimpan = await putuskanProposalRepository(prisma, params.id_proposal_tugas_akhir, {
      status: body.status,
      catatan,
      user_modified: request.user?.preferred_username,
   });

   if (!tersimpan) {
      return reply.status(409).send({
         success: false,
         message: "Proposal ini tidak sedang menunggu keputusan. Muat ulang halaman untuk melihat status terbarunya.",
      });
   }

   await forgetByPattern(CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Keputusan berhasil disimpan.",
   });
};

export const getCariMahasiswaService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { search: string };

   const data = await getCariMahasiswaRepository(prisma, sanitizeString(query.search) ?? "");

   return reply.send({
      success: true,
      data,
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_proposal_tugas_akhir: string };

   await deleteRepository(prisma, params.id_proposal_tugas_akhir);

   await forgetByRequest(request, true);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_proposal_tugas_akhir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_proposal_tugas_akhir),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createBimbinganProposalService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as { pembimbing_proposal: PembimbingProposalPayload[] };

   const payload: PembimbingProposalPayload[] =
      body.pembimbing_proposal.map((item) => ({
         id_proposal_tugas_akhir: item.id_proposal_tugas_akhir,
         nip_dosen: sanitizeString(item.nip_dosen) ?? "",
         nama_dosen: sanitizeString(item.nama_dosen) ?? "",
         pembiming_ke: item.pembiming_ke,
         create_at: DateHelper.now(),
         user_modified: username,
      })) ?? [];

   if (payload.length > 0) {
      await createBimbinganProposalRepository(prisma, payload);

      await forgetByRequest(request);
   }

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const getBimbinganProposalService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_proposal_tugas_akhir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getBimbinganProposalRepository(prisma, query.id_proposal_tugas_akhir),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getSyaratUjianService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_program_studi: string; id_jenis_aktivitas_mahasiswa: number };

   const periode = await getPeriodeAktifRepository(prisma);

   const filter = {
      id_periode: Number(periode?.id_periode),
      id_program_studi: query.id_program_studi,
      id_jenis_aktivitas_mahasiswa: Number(sanitizeNumericString(query.id_jenis_aktivitas_mahasiswa)),
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getSyaratUjianRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      data,
   });
};
