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
   getUntukDiubahRepository,
   putuskanProposalRepository,
   submitRepository,
   updateRepository,
} from "./repository";
import { encode } from "html-entities";
import { periksaPerubahan } from "./aturan";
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
      cakupan: request.cakupanProdi,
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

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const { id_proposal_tugas_akhir: id } = request.params as { id_proposal_tugas_akhir: string };
   const body = request.body as Omit<ProposalTugasAkhirPayload, "status" | "catatan"> & {
      status: StatusProposalTugasAkhir;
      catatan?: string | null;
      update_at_awal: string | null;
   };

   const proposal = await getUntukDiubahRepository(prisma, id);

   if (!proposal) {
      return reply.status(404).send({ success: false, message: "Proposal tidak ditemukan." });
   }

   const waktuTersimpan = proposal.update_at ? new Date(proposal.update_at) : null;
   const waktuDibuka = body.update_at_awal ? new Date(body.update_at_awal) : null;
   const sudahBerubah = () =>
      reply.status(409).send({
         success: false,
         message: "Proposal ini berubah sejak Anda membukanya. Muat ulang halaman untuk melihat isi terbarunya.",
      });

   if (waktuTersimpan?.getTime() !== waktuDibuka?.getTime()) {
      return sudahBerubah();
   }

   const topik = sanitizeString(body.topik);
   const judul = sanitizeString(body.judul);
   const catatan = body.catatan?.trim() || null;

   const errors = periksaPerubahan({
      status_lama: proposal.status,
      status: body.status,
      catatan,
      topik,
      judul,
      punya_tugas_akhir: proposal.riwayat_pendidikan.tugas_akhir.length > 0,
   });

   if (!topik || !judul || Object.keys(errors).length > 0) {
      return reply.status(400).send({ success: false, message: "Validasi gagal", errors });
   }

   const tersimpan = await updateRepository(
      prisma,
      { id, status: proposal.status, update_at: waktuTersimpan },
      {
         tanggal_pengajuan: new Date(body.tanggal_pengajuan),
         topik,
         topik_en: sanitizeString(body.topik_en),
         judul,
         judul_en: sanitizeString(body.judul_en),
         abstrak: encode(sanitizeString(body.abstrak) ?? ""),
         status: body.status,
         catatan,
         user_modified: request.user?.preferred_username,
      },
   );

   if (!tersimpan) {
      return sudahBerubah();
   }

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

   const data = await getCariMahasiswaRepository(prisma, sanitizeString(query.search) ?? "", request.cakupanProdi);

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
