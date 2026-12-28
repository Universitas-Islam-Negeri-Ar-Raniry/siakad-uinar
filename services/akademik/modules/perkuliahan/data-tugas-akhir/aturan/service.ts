import { FastifyReply, FastifyRequest } from "fastify";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { querystring } from "../../../../common/querystring";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import {
   checkDuplicateDataRepository,
   createDetailTahapRepository,
   createRepository,
   createSyaratTugasAkhirRepository,
   deleteDetailTahapRepository,
   deleteRepository,
   deleteSyaratTugasAkhirRepository,
   getAllDetailTahapRepository,
   getAllKomposisiNilaiTugasAkhirRepository,
   getAllRepository,
   getAllSyaratTugasAkhirRepository,
   getDetailDetailTahapRepository,
   getDetailRepository,
   getDetailSyaratTugasAkhirRepository,
   getOptionsFormsDetailTahapRepository,
   getOptionsFormsKomposisiNilaiTugasAkhirRepository,
   getOptionsFormsRepository,
   getOptionsFormsSyaratTugasAkhirRepository,
   getOptionsRepository,
   updateDetailTahapRepository,
   updateSyaratTugasAkhirRepository,
   upsertKomponenKomposisiNilaiTugasAkhirRepository,
   upsertKomposisiNilaiTugasAkhirRepository,
} from "./repository";
import { AturanTugasAkhirPayload } from "../../../../../types/aturan_tugas_akhir";
import { LevelAturanTugasAkhir } from "../../../../../types/level_aturan_tugas_akhir";
import { TahapAturanTugasAkhirPayload } from "../../../../../types/tahap_aturan_tugas_akhir";
import { IyaTidak } from "../../../../../types/iya_tidak";
import { SyaratTugasAkhirPayload } from "../../../../../types/syarat_tugas_akhir";
import { sanitizeString } from "../../../../common/helper";
import { DetailKomposisiNilaiKey, GetAllFilter, SubmitKomposisiNilaiTugasAkhirPayload } from "./schema";
import { KomponenKomposisiNilaiTaPayload } from "../../../../../types/komponen_komposisi_nilai_ta";
import { KomposisiNilaiTugasAkhirPayload } from "../../../../../types/komposisi_nilai_tugas_akhir";

const PERSENTASE_TOTAL = 100;
const ATURAN_TUGAS_AKHIR_CACHE_PATTERN = "GET:/perkuliahan/data-tugas-akhir/aturan*";

interface ValidationErrorResponse {
   success: false;
   message: string;
   errors: Record<string, string>;
}

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as querystring & GetAllFilter;

   const take = Number(query.limit);
   const filter = {
      ...query,
      take,
      skip: take * Number(query.page),
      id_fakultas: query.id_fakultas || undefined,
      id_program_studi: sanitizeString(query.id_program_studi) ?? "",
      id_jenis_aktivitas_mahasiswa: Number(query.id_jenis_aktivitas_mahasiswa) || 0,
      id_periode: Number(query.id_periode) || 0,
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

export const getOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsFormsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsFormsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as AturanTugasAkhirPayload & { unit: string };

   const checkData = await checkDuplicateDataRepository(prisma, body);

   if (checkData > 0) {
      return reply.status(400).send({
         success: false,
         message: "Data sudah digunakan sebelumnya (duplikat).",
      });
   }

   const aturan = await createRepository(prisma, {
      id_fakultas: body.level === "FAKULTAS" ? body.id_fakultas : undefined,
      id_program_studi: body.level === "PROGRAM_STUDI" ? body.id_program_studi || undefined : undefined,
      level: body.level as LevelAturanTugasAkhir,
      id_periode: body.id_periode,
      id_jenis_aktivitas_mahasiswa: body.id_jenis_aktivitas_mahasiswa,
      user_modified: username,
   });

   await forgetByPattern(ATURAN_TUGAS_AKHIR_CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
      data: {
         id_aturan: aturan?.id,
      },
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_aturan_tugas_akhir: string };

   await deleteRepository(prisma, params.id_aturan_tugas_akhir);

   await forgetByPattern(ATURAN_TUGAS_AKHIR_CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_aturan_tugas_akhir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id_aturan_tugas_akhir),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsFormsDetailTahapService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsFormsDetailTahapRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createDetailTahapService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as TahapAturanTugasAkhirPayload;

   await createDetailTahapRepository(prisma, {
      id_tahap_tugas_akhir: body.id_tahap_tugas_akhir,
      apakah_ujian: body.apakah_ujian as IyaTidak,
      id_aturan_tugas_akhir: body.id_aturan_tugas_akhir,
      urutan: body.urutan,
      user_modified: username,
   });
   await forgetByPattern(ATURAN_TUGAS_AKHIR_CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateDetailTahapService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_tahap_aturan_tugas_akhir: string };
   const username = request.user?.preferred_username;
   const body = request.body as TahapAturanTugasAkhirPayload;

   await updateDetailTahapRepository(prisma, params.id_tahap_aturan_tugas_akhir, {
      id_tahap_tugas_akhir: body.id_tahap_tugas_akhir,
      apakah_ujian: body.apakah_ujian as IyaTidak,
      id_aturan_tugas_akhir: body.id_aturan_tugas_akhir,
      urutan: body.urutan,
      user_modified: username,
   });
   await forgetByPattern(ATURAN_TUGAS_AKHIR_CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteDetailTahapService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_tahap_aturan_tugas_akhir: string };

   await deleteDetailTahapRepository(prisma, params.id_tahap_aturan_tugas_akhir);
   await forgetByPattern(ATURAN_TUGAS_AKHIR_CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getAllDetailTahapService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_aturan_tugas_akhir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllDetailTahapRepository(prisma, query.id_aturan_tugas_akhir),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getDetailDetailTahapService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_tahap_aturan_tugas_akhir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailDetailTahapRepository(prisma, params.id_tahap_aturan_tugas_akhir),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsFormsSyaratTugasAkhirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsFormsSyaratTugasAkhirRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createSyaratTugasAkhirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as SyaratTugasAkhirPayload;

   await createSyaratTugasAkhirRepository(prisma, {
      id_tahap_aturan_tugas_akhir: body.id_tahap_aturan_tugas_akhir,
      id_referensi_tugas_akhir: body.id_referensi_tugas_akhir,
      keterangan: sanitizeString(body.keterangan) ?? "",
      upload_berkas: body.upload_berkas as IyaTidak,
      jumlah_dokumen: Number(body.jumlah_dokumen) ?? null,
      aktif: body.aktif as IyaTidak,
      user_modified: username,
   });
   await forgetByPattern(ATURAN_TUGAS_AKHIR_CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateSyaratTugasAkhirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_syarat_tugas_akhir: string };
   const username = request.user?.preferred_username;
   const body = request.body as SyaratTugasAkhirPayload;

   await updateSyaratTugasAkhirRepository(prisma, params.id_syarat_tugas_akhir, {
      id_tahap_aturan_tugas_akhir: body.id_tahap_aturan_tugas_akhir,
      id_referensi_tugas_akhir: body.id_referensi_tugas_akhir,
      keterangan: sanitizeString(body.keterangan) ?? "",
      upload_berkas: body.upload_berkas as IyaTidak,
      jumlah_dokumen: Number(body.jumlah_dokumen) ?? null,
      aktif: body.aktif as IyaTidak,
      user_modified: username,
   });
   await forgetByPattern(ATURAN_TUGAS_AKHIR_CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const getAllSyaratTugasAkhirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_tahap_aturan_tugas_akhir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllSyaratTugasAkhirRepository(prisma, query.id_tahap_aturan_tugas_akhir),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getDetailSyaratTugasAkhirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_syarat_tugas_akhir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailSyaratTugasAkhirRepository(prisma, params.id_syarat_tugas_akhir),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const deleteSyaratTugasAkhirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_syarat_tugas_akhir: string };

   await deleteSyaratTugasAkhirRepository(prisma, params.id_syarat_tugas_akhir);
   await forgetByPattern(ATURAN_TUGAS_AKHIR_CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getOptionsFormsKomposisiNilaiTugasAkhirService = async (
   prisma: PrismaClient,
   request: FastifyRequest,
   reply: FastifyReply,
) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsFormsKomposisiNilaiTugasAkhirRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const submitKomposisiNilaiTugasAkhirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as SubmitKomposisiNilaiTugasAkhirPayload;

   const validationMessages: string[] = [];

   const totalKomponen = body.komposisi_nilai.reduce((total, item) => total + (Number(item.persentase) || 0), 0);

   if (totalKomponen !== PERSENTASE_TOTAL) {
      validationMessages.push(`Total persentase komponen harus ${PERSENTASE_TOTAL}% (saat ini ${totalKomponen}%).`);
   }

   for (const item of body.komposisi_nilai) {
      if (!item.checked) {
         continue;
      }

      const detailKey = item.jenis.toLowerCase() as DetailKomposisiNilaiKey;
      const totalDetail = (item[detailKey] ?? []).reduce((total, detail) => total + (Number(detail.persentase) || 0), 0);

      if (totalDetail !== PERSENTASE_TOTAL) {
         validationMessages.push(`Total persentase ${item.jenis} harus ${PERSENTASE_TOTAL}% (saat ini ${totalDetail}%).`);
      }
   }

   if (validationMessages.length > 0) {
      return reply.status(400).send({
         success: false,
         message: "Validasi gagal",
         errors: { komposisi_nilai: validationMessages.join(" ") },
      } satisfies ValidationErrorResponse);
   }

   const payloadKomponen: KomponenKomposisiNilaiTaPayload[] = [];
   const payloadKomposisiNilai: KomposisiNilaiTugasAkhirPayload[] = [];

   for (const item of body.komposisi_nilai) {
      payloadKomponen.push({
         id_aturan_tugas_akhir: body.id_aturan_tugas_akhir,
         jenis: item.jenis,
         persentase: item.checked ? Number(item.persentase) || 0 : 0,
         user_modified: username,
      });

      if (!item.checked) {
         continue;
      }

      const detailKey = item.jenis.toLowerCase() as DetailKomposisiNilaiKey;

      for (const detail of item[detailKey] ?? []) {
         payloadKomposisiNilai.push({
            id_aturan_tugas_akhir: body.id_aturan_tugas_akhir,
            jenis: item.jenis,
            id_unsur_nilai_tugas_akhir: detail.id_unsur_nilai_tugas_akhir,
            persentase: Number(detail.persentase) || 0,
            user_modified: username,
         });
      }
   }

   await prisma.$transaction(async (tx) => {
      if (payloadKomponen.length > 0) {
         await upsertKomponenKomposisiNilaiTugasAkhirRepository(tx, payloadKomponen, body.id_aturan_tugas_akhir);
      }

      if (payloadKomposisiNilai.length > 0) {
         await upsertKomposisiNilaiTugasAkhirRepository(tx, payloadKomposisiNilai);
      }
   });

   await forgetByPattern(ATURAN_TUGAS_AKHIR_CACHE_PATTERN);

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const getAllKomposisiNilaiTugasAkhirService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_aturan_tugas_akhir: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllKomposisiNilaiTugasAkhirRepository(prisma, query.id_aturan_tugas_akhir),
   });

   return reply.send({
      success: true,
      data,
   });
};
