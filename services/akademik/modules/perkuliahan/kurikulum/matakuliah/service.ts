import { encode } from "html-entities";
import { FastifyReply, FastifyRequest } from "fastify";
import {
   constraitRencanaPembelajaranRepository,
   constraitRencanaPembelajaranUpdateRepository,
   createRencanaPembelajaranRepository,
   createRepository,
   deleteMappingRencanaPembelajaranRepository,
   deletePemetaanCPMKRepository,
   deleteRencanaEvaluasiRepository,
   deleteRencanaPembelajaranRepository,
   deleteRepository,
   deleteSyncMappingCPMKPembelajaranRepository,
   getAllRepository,
   getDaftarRPSRepository,
   getDetailRencanaPembelajaranRepository,
   getDetailRepository,
   getOptionsPemetaanCPMKRepository,
   getOptionsRencanaEvaluasiRepository,
   getOptionsRencanaPembelajaranRepository,
   getOptionsRepository,
   getPemetaanCPLRepository,
   getPemetaanCPMKRepository,
   getPeriodeAktifRepository,
   getRencanaEvaluasiRepository,
   getRencanaPembelajaranRepository,
   matakuliahUnique,
   matakuliahUniqueUpdate,
   syncKoordinatorMatakuliahRepository,
   syncMappingCPMKPembelajaranRepository,
   syncPemetaanCPLRepository,
   syncPemetaanCPMK_MKRepository,
   syncPengembangRPSRepository,
   updateRencanaEvaluasiRepository,
   updateRencanaPembelajaranRepository,
   updateRepository,
   updateRPSRepository,
} from "./repository";
import { sanitizeString } from "../../../../common/helper";
import { querystring } from "../../../../common/querystring";
import { IsIya } from "../../../../../types/isiya";
import { IsAda } from "../../../../../types/isada";
import { MatakuliahPayload } from "../../../../../types/matakuliah";
import { PemetaanCplMkPayload } from "../../../../../types/pemetaan_cpl_mk";
import { MatakuliahRpsPayload } from "../../../../../types/matakuliah_rps";
import { PemetaanCpmkPayload } from "../../../../../types/pemetaan_cpmk";
import { RencanaPembelajaranPayload } from "../../../../../types/rencana_pembelajaran";
import { PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { RencanaEvaluasiPayload } from "../../../../../types/rencana_evaluasi";
import { RencanaEvaluasiCpmkPayload } from "../../../../../types/rencana_evaluasi_cpmk";
import { IyaTidak } from "../../../../../types/iya_tidak";
import { PemetaanCpmkCplPayload } from "../../../../../types/pemetaan_cpmk_cpl";
import { forgetByPattern, forgetByRequest, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";

export const getAllService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as Omit<querystring, "id_program_studi"> & { id_tahun_kurikulum?: string; id_program_studi?: string };

   const take = Number(query.limit);
   const skip = Number(take) * Number(query.page);
   const search = query?.search?.trim() ?? "";
   const id_tahun_kurikulum = query?.id_tahun_kurikulum ?? "";
   const id_program_studi = query?.id_program_studi ?? "";

   const data = await getAllRepository(prisma, take, skip, search, id_tahun_kurikulum, id_program_studi);

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const [defaultData, periode] = await Promise.all([getDetailRepository(prisma, params.id), getPeriodeAktifRepository(prisma)]);

   const data = { ...defaultData, periode_aktif: periode?.id_periode };

   return reply.send({
      success: true,
      data,
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as MatakuliahPayload & {
      koordinator_matakuliah: {
         value: string;
         label: string;
      };
      pengembang_rps: {
         value: string;
         label: string;
      }[];
   };
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   let id_matakuliah: string = "";

   await prisma.$transaction(async (tx) => {
      const duplicate = await matakuliahUnique(tx as PrismaClient, sanitizeString(body.kode) ?? "");

      if (duplicate) {
         validationError.errors.kode = "Kode sudah terdaftar";
         return;
      }

      const matkul = await createRepository(tx as PrismaClient, {
         kode: sanitizeString(body.kode) ?? "",
         nama: sanitizeString(body.nama) ?? "",
         id_kelompok_matakuliah: sanitizeString(body.id_kelompok_matakuliah) ?? "",
         sks_tatap_muka: body.sks_tatap_muka,
         sks_praktek: body.sks_praktek,
         sks_praktek_lapangan: body.sks_praktek_lapangan,
         sks_simulasi: body.sks_simulasi,
         metode_kuliah: sanitizeString(body.metode_kuliah) ?? "",
         ada_sap: body.ada_sap ?? IsAda.TIDAK_ADA,
         ada_silabus: body.ada_silabus ?? IsAda.TIDAK_ADA,
         ada_bahan_ajar: body.ada_bahan_ajar ?? IsAda.TIDAK_ADA,
         ada_acara_praktek: body.ada_acara_praktek ?? IsAda.TIDAK_ADA,
         ada_diktat: body.ada_diktat ?? IsAda.TIDAK_ADA,
         tanggal_mulai_efektif: body.tanggal_mulai_efektif ? new Date(body.tanggal_mulai_efektif) : undefined,
         tanggal_akhir_efektif: body.tanggal_akhir_efektif ? new Date(body.tanggal_akhir_efektif) : undefined,
         id_tahun_kurikulum: body.id_tahun_kurikulum,
         sks: body.sks,
         nama_en: sanitizeString(body.nama_en) ?? "",
         id_program_studi: body.id_program_studi,
         create_at: new Date(),
         user_modified: username,
         merupakan_mku: body.merupakan_mku ?? IsIya.BUKAN,
         id_mapping_jenis_matakuliah: body.id_mapping_jenis_matakuliah,
      });

      id_matakuliah = matkul.id;

      await syncKoordinatorMatakuliahRepository(tx as PrismaClient, {
         id_matakuliah,
         koordinator: sanitizeString(body.koordinator_matakuliah?.value) ?? "",
         nama_koordinator: sanitizeString(body.koordinator_matakuliah?.label)?.split(" - ")?.[1] ?? "",
         user_modified: username,
      });

      const payloadPengembangRPS =
         body?.pengembang_rps?.map((item) => ({
            id_matakuliah,
            pengembang: sanitizeString(item.value) ?? "",
            nama_pengembang: sanitizeString(item.label)?.split(" - ")?.[1] ?? "",
            user_modified: username,
         })) ?? [];

      await syncPengembangRPSRepository(tx as PrismaClient, id_matakuliah, payloadPengembangRPS);
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
      data: { id_matakuliah, redirect: true },
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as MatakuliahPayload & {
      koordinator_matakuliah: {
         value: string;
         label: string;
      };
      pengembang_rps: {
         value: string;
         label: string;
      }[];
   };
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   let id_matakuliah: string = "";

   await prisma.$transaction(async (tx) => {
      const duplicate = await matakuliahUniqueUpdate(tx as PrismaClient, sanitizeString(body.kode) ?? "", params.id);

      if (duplicate) {
         validationError.errors.kode = "Kode sudah terdaftar";
         return;
      }

      const matkul = await updateRepository(tx as PrismaClient, params.id, {
         kode: sanitizeString(body.kode) ?? "",
         nama: sanitizeString(body.nama) ?? "",
         id_kelompok_matakuliah: sanitizeString(body.id_kelompok_matakuliah) ?? "",
         sks_tatap_muka: body.sks_tatap_muka,
         sks_praktek: body.sks_praktek,
         sks_praktek_lapangan: body.sks_praktek_lapangan,
         sks_simulasi: body.sks_simulasi,
         metode_kuliah: sanitizeString(body.metode_kuliah) ?? "",
         ada_sap: body.ada_sap ?? IsAda.TIDAK_ADA,
         ada_silabus: body.ada_silabus ?? IsAda.TIDAK_ADA,
         ada_bahan_ajar: body.ada_bahan_ajar ?? IsAda.TIDAK_ADA,
         ada_acara_praktek: body.ada_acara_praktek ?? IsAda.TIDAK_ADA,
         ada_diktat: body.ada_diktat ?? IsAda.TIDAK_ADA,
         tanggal_mulai_efektif: body.tanggal_mulai_efektif ? new Date(body.tanggal_mulai_efektif) : undefined,
         tanggal_akhir_efektif: body.tanggal_akhir_efektif ? new Date(body.tanggal_akhir_efektif) : undefined,
         id_tahun_kurikulum: body.id_tahun_kurikulum,
         sks: body.sks,
         nama_en: sanitizeString(body.nama_en) ?? "",
         id_program_studi: body.id_program_studi,
         update_at: DateHelper.now(),
         user_modified: username,
         merupakan_mku: body.merupakan_mku ?? IsIya.BUKAN,
         id_mapping_jenis_matakuliah: body.id_mapping_jenis_matakuliah,
      });

      id_matakuliah = matkul.id;

      await syncKoordinatorMatakuliahRepository(tx as PrismaClient, {
         id_matakuliah,
         koordinator: sanitizeString(body.koordinator_matakuliah.value) ?? "",
         nama_koordinator: sanitizeString(body.koordinator_matakuliah.label)?.split(" - ")?.[1] ?? "",
         user_modified: username,
      });

      const payloadPengembangRPS =
         body?.pengembang_rps?.map((item) => ({
            id_matakuliah,
            pengembang: sanitizeString(item.value) ?? "",
            nama_pengembang: sanitizeString(item.label)?.split(" - ")?.[1] ?? "",
            user_modified: username,
         })) ?? [];

      await syncPengembangRPSRepository(tx as PrismaClient, id_matakuliah, payloadPengembangRPS);
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
      data: { id_matakuliah, redirect: true },
   });
};

export const deleteService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteRepository(prisma, params.id);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getOptionsService = async (prisma: PrismaClient, reply: FastifyReply) => {
   const data = await getOptionsRepository(prisma);

   return reply.send({
      success: true,
      data,
   });
};

export const getPemetaanCPLService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_tahun_kurikulum: string; id_matakuliah: string };

   const filter = {
      id_tahun_kurikulum: query.id_tahun_kurikulum,
      id_matakuliah: query.id_matakuliah,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getPemetaanCPLRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const updatePemetaanCPLService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as { pemetaan_cpl_mk: PemetaanCplMkPayload[] };
   const username = request.user?.preferred_username;

   const payload: PemetaanCplMkPayload[] = body.pemetaan_cpl_mk.map((item) => ({
      id_manajemen_capaian: item.id_manajemen_capaian,
      id_matakuliah: item.id_matakuliah,
      id_manajemen_cpl: item.id_manajemen_cpl,
      user_modified: username,
      id_tahun_kurikulum: item.id_tahun_kurikulum,
      is_digunakan: item.is_digunakan as IyaTidak,
   }));

   await syncPemetaanCPLRepository(prisma, payload);

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
      content: [request],
   });
};

export const getDaftarRPSService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_tahun_kurikulum: string; id_periode: number; id_matakuliah: string };

   const filter = {
      id_matakuliah: query.id_matakuliah,
      id_tahun_kurikulum: query.id_tahun_kurikulum,
      id_periode: query.id_periode,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDaftarRPSRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const updateRPSService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as MatakuliahRpsPayload;
   const username = request.user?.preferred_username;

   await updateRPSRepository(prisma, {
      id_tahun_kurikulum: body.id_tahun_kurikulum,
      id_matakuliah: body.id_matakuliah,
      tanggal_penyusunan: new Date(body.tanggal_penyusunan),
      deskripsi: sanitizeString(encode(body.deskripsi)) ?? "",
      deskripsi_en: sanitizeString(encode(body.deskripsi_en)) ?? "",
      tujuan: sanitizeString(encode(body.tujuan)) ?? "",
      materi: sanitizeString(encode(body.materi)) ?? "",
      pustaka_utama: sanitizeString(encode(body.pustaka_utama)) ?? "",
      pustaka_pendukung: sanitizeString(encode(body.pustaka_pendukung)) ?? "",
      media_perangkat_lunak: sanitizeString(encode(body.media_perangkat_lunak)) ?? "",
      media_perangkat_keras: sanitizeString(encode(body.media_perangkat_keras)) ?? "",
      user_modified: username,
      id_periode: body.id_periode,
   });

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const getRencanaPembelajaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_tahun_kurikulum: string; id_program_studi: string; id_periode: number; id_matakuliah: string };

   const filter = {
      id_matakuliah: query.id_matakuliah,
      id_tahun_kurikulum: query.id_tahun_kurikulum,
      id_program_studi: query.id_program_studi,
      id_periode: query.id_periode,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getRencanaPembelajaranRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsRencanaPembelajaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_matakuliah: string; id_tahun_kurikulum: string; id_program_studi: string };

   const filter = {
      id_matakuliah: query.id_matakuliah,
      id_tahun_kurikulum: query.id_tahun_kurikulum,
      id_program_studi: query.id_program_studi,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsRencanaPembelajaranRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getPemetaanCPMKService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_program_studi: string; id_tahun_kurikulum: string; id_matakuliah: string };

   const filter = {
      id_matakuliah: query.id_matakuliah,
      id_tahun_kurikulum: query.id_tahun_kurikulum,
      id_program_studi: query.id_program_studi,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getPemetaanCPMKRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsPemetaanCPMKService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_matakuliah: string; id_tahun_kurikulum: string };

   const filter = {
      id_matakuliah: query.id_matakuliah,
      id_tahun_kurikulum: query.id_tahun_kurikulum,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsPemetaanCPMKRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createRencanaPembelajaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as RencanaPembelajaranPayload & {
      mapping_cpmk_pembelajaran: { value: string; label: string }[];
   };
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = null;

   await prisma.$transaction(async (tx) => {
      const duplicate = await constraitRencanaPembelajaranRepository(
         tx as PrismaClient,
         body.id_tahun_kurikulum,
         body.id_matakuliah,
         body.id_program_studi,
         body.sesi,
      );

      if (duplicate) {
         validationError = {
            success: false,
            message: "Validasi gagal",
            errors: {
               sesi: "Sesi sudah terdaftar",
            },
         };
         return;
      }

      const create = await createRencanaPembelajaranRepository(tx as PrismaClient, {
         id_tahun_kurikulum: body.id_tahun_kurikulum,
         id_matakuliah: body.id_matakuliah,
         id_program_studi: body.id_program_studi,
         sesi: body.sesi,
         id_jenis_pertemuan: body.id_jenis_pertemuan,
         materi: encode(sanitizeString(body.materi) ?? ""),
         materi_en: encode(sanitizeString(body.materi_en) ?? ""),
         indikator_penilaian: encode(sanitizeString(body.indikator_penilaian) ?? ""),
         kriteria_penilaian: encode(sanitizeString(body.kriteria_penilaian) ?? ""),
         metode_pembelajaran_luring: encode(sanitizeString(body.metode_pembelajaran_luring) ?? ""),
         metode_pembelajaran_daring: encode(sanitizeString(body.metode_pembelajaran_daring) ?? ""),
         bobot_penilaian: body.bobot_penilaian ?? 0,
         create_at: new Date(),
         user_modified: username,
         id_periode: body.id_periode,
      });

      const payloadCPMK =
         body.mapping_cpmk_pembelajaran?.map((item) => ({
            id_rencana_pembelajaran: create.id,
            id_pemetaan_cpmk: String(item.value),
            user_modified: username,
         })) ?? [];

      await syncMappingCPMKPembelajaranRepository(tx as PrismaClient, payloadCPMK);
   });

   if (validationError) {
      return reply.status(400).send(validationError);
   }

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const updateRencanaPembelajaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const id_rencana_pembelajaran = (request.params as { id_rencana_pembelajaran: string })?.id_rencana_pembelajaran;
   const body = request.body as RencanaPembelajaranPayload & {
      mapping_cpmk_pembelajaran: { value: string; label: string }[];
   };
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = null;

   await prisma.$transaction(async (tx) => {
      const duplicate = await constraitRencanaPembelajaranUpdateRepository(
         tx as PrismaClient,
         body.id_tahun_kurikulum,
         body.id_matakuliah,
         body.id_program_studi,
         body.sesi,
         id_rencana_pembelajaran,
      );

      if (duplicate) {
         validationError = {
            success: false,
            message: "Validasi gagal",
            errors: {
               sesi: "Sesi sudah terdaftar",
            },
         };
         return;
      }

      const create = await updateRencanaPembelajaranRepository(tx as PrismaClient, id_rencana_pembelajaran, {
         id_tahun_kurikulum: body.id_tahun_kurikulum,
         id_matakuliah: body.id_matakuliah,
         id_program_studi: body.id_program_studi,
         sesi: body.sesi,
         id_jenis_pertemuan: body.id_jenis_pertemuan,
         materi: encode(sanitizeString(body.materi) ?? ""),
         materi_en: encode(sanitizeString(body.materi_en) ?? ""),
         indikator_penilaian: encode(sanitizeString(body.indikator_penilaian) ?? ""),
         kriteria_penilaian: encode(sanitizeString(body.kriteria_penilaian) ?? ""),
         metode_pembelajaran_luring: encode(sanitizeString(body.metode_pembelajaran_luring) ?? ""),
         metode_pembelajaran_daring: encode(sanitizeString(body.metode_pembelajaran_daring) ?? ""),
         bobot_penilaian: body.bobot_penilaian ?? 0,
         update_at: new Date(),
         user_modified: username,
         id_periode: body.id_periode,
      });

      await deleteSyncMappingCPMKPembelajaranRepository(tx as PrismaClient, id_rencana_pembelajaran);

      const payloadCPMK =
         body.mapping_cpmk_pembelajaran?.map((item) => ({
            id_rencana_pembelajaran: create.id,
            id_pemetaan_cpmk: String(item.value),
            user_modified: username,
         })) ?? [];

      await syncMappingCPMKPembelajaranRepository(tx as PrismaClient, payloadCPMK);
   });

   if (validationError) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern("GET:/perkuliahan/kurikulum/matakuliah/rencana-pembelajaran*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteRencanaPembelajaranService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const id_rencana_pembelajaran = (request.params as { id: string })?.id;

   await prisma.$transaction(async (tx: any) => {
      await deleteMappingRencanaPembelajaranRepository(tx, id_rencana_pembelajaran);
      await deleteRencanaPembelajaranRepository(tx, id_rencana_pembelajaran);
   });

   await forgetByPattern(`GET:/perkuliahan/kurikulum/matakuliah/rencana-pembelajaran*`);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getDetailRencanaPembelajaranService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_matakuliah: string; id_rencana_pembelajaran: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRencanaPembelajaranRepository(prisma, params.id_rencana_pembelajaran),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsRencanaEvaluasiService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getOptionsRencanaEvaluasiRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const updateRencanaEvaluasiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as {
      rencana_evaluasi: Array<RencanaEvaluasiPayload & { rencana_evaluasi_cpmk: RencanaEvaluasiCpmkPayload[] }>;
   };

   const payloadRencanaEvaluasi: RencanaEvaluasiPayload[] = [];
   const payloadRencanaEvaluasiCPMK: RencanaEvaluasiCpmkPayload[][] = [];

   const totalBobot = (body.rencana_evaluasi ?? [])
      .flatMap((re) => re.rencana_evaluasi_cpmk ?? [])
      .reduce((total, item) => total + (Number(item.nilai) || 0), 0);

   if (totalBobot !== 100) {
      return reply.status(400).send({
         success: false,
         message: `Total bobot harus 100%. Saat ini total bobot adalah ${Number(totalBobot).toFixed(2)}%.`,
      });
   }

   for (const item of body.rencana_evaluasi) {
      const index = payloadRencanaEvaluasi.length;

      payloadRencanaEvaluasi.push({
         id_matakuliah: item.id_matakuliah,
         id_tahun_kurikulum: item.id_tahun_kurikulum,
         id_program_studi: item.id_program_studi,
         id_unsur_nilai: item.id_unsur_nilai,
         bobot: item.rencana_evaluasi_cpmk?.reduce((total, rec) => total + (Number(rec.nilai) || 0), 0) ?? 0,
         id_syarat_lulus_evaluasi: item.id_syarat_lulus_evaluasi,
         user_modified: username,
         id_periode: item.id_periode,
      });

      payloadRencanaEvaluasiCPMK[index] = item.rencana_evaluasi_cpmk.map((rec) => ({
         id_rencana_evaluasi: "",
         id_pemetaan_cpmk: rec.id_pemetaan_cpmk,
         nilai: rec.nilai,
         user_modified: username,
      }));
   }

   if (payloadRencanaEvaluasi.length > 0) {
      await updateRencanaEvaluasiRepository(prisma, payloadRencanaEvaluasi, payloadRencanaEvaluasiCPMK);
   }

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const getRencanaEvaluasiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_tahun_kurikulum: string; id_program_studi: string; id_matakuliah: string; id_periode: number };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getRencanaEvaluasiRepository(prisma, query),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const deleteRencanaEvaluasiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteRencanaEvaluasiRepository(prisma, params.id);

   return reply.send({
      success: true,
      message: "Data berhasil diahapus.",
   });
};

export const submitPemetaanCPMKService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as {
      pemetaan_cpmk: Array<
         PemetaanCpmkPayload & {
            pemetaan_cpmk_cpl: PemetaanCpmkCplPayload[];
         }
      >;
   };
   const username = request.user?.preferred_username;

   const totalBobot = (body.pemetaan_cpmk ?? [])
      .flatMap((pc) => pc.pemetaan_cpmk_cpl ?? [])
      .reduce((total, item) => total + (Number(item.nilai) || 0), 0);

   if (totalBobot !== 100) {
      return reply.status(400).send({
         success: false,
         message: `Total bobot harus 100%. Saat ini total bobot adalah ${totalBobot}%.`,
      });
   }

   const payloadPemetaanCPMK: Array<PemetaanCpmkPayload & { pemetaan_cpmk_cpl: PemetaanCpmkCplPayload[] }> = [];

   for (const item of body.pemetaan_cpmk) {
      payloadPemetaanCPMK.push({
         id_matakuliah: item.id_matakuliah,
         id_tahun_kurikulum: item.id_tahun_kurikulum,
         id_program_studi: item.id_program_studi,
         kode: sanitizeString(item.kode)?.toUpperCase() ?? "",
         deskripsi: sanitizeString(item.deskripsi) ?? "",
         deskripsi_en: sanitizeString(item.deskripsi_en) ?? "",
         target: Number(item.target) || 0,
         user_modified: username,
         bobot: (item.pemetaan_cpmk_cpl ?? []).reduce((total, item) => total + (Number(item.nilai) || 0), 0) ?? 0,
         pemetaan_cpmk_cpl:
            item.pemetaan_cpmk_cpl.map((pcc) => ({
               id_pemetaan_cpmk: "",
               id_manajemen_cpl: pcc.id_manajemen_cpl,
               nilai: Number(pcc.nilai) || 0,
               user_modified: username,
            })) ?? [],
      });
   }

   if (payloadPemetaanCPMK.length > 0) {
      await syncPemetaanCPMK_MKRepository(prisma, payloadPemetaanCPMK);
   }

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const deletePemetaanCPMKService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_pemetaan_cpmk: string };

   await deletePemetaanCPMKRepository(prisma, params.id_pemetaan_cpmk);

   await forgetByRequest(request);

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};
