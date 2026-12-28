import { FastifyReply, FastifyRequest } from "fastify";
import {
   checkExistSkalaNilaiRepository,
   createMatakuliahKurikulumRepository,
   createRepository,
   deleteKonsentrasiMatakuliahRepository,
   deleteMatakuliahKonsentrasiKurikulumRepository,
   deleteMatakuliahKurikulumRepository,
   deleteMatakuliahPrasyaratKurikulumRepository,
   generateSkalaNilaiKurikulumRepository,
   getAllMatakuliahKurikulumRepository,
   getAllRepository,
   getDaftarMatakuliahRepository,
   getDaftarPredikatKelulusanRepository,
   getDaftarProgramStudiRepository,
   getDetailMatakuliahKurikulumRepository,
   getDetailRepository,
   getOptionsMatakuliahKurikulumRepository,
   getOptionsRepository,
   getReferensiSkalaNilai,
   getSkalaNilaiRepository,
   handleDownloadKurikulumProdiRepository,
   kurikulumProdiUnique,
   submitMatakuliahKurikulumPrasyaratRepository,
   submitParentPrasyaratRepository,
   syncKonsentrasiMatakuliahRepository,
   uniqueMatakuliahKurikulum,
   updateMatakuliahKurikulumDetailRespository,
   updateRepository,
   updateSkalaNilaiKurikulumRepository,
   updateSkalaNilaiRepository,
   upsertPredikatKelulusanRepository,
} from "./repository";
import { querystring } from "../../../../common/querystring";
import type { IyaTidak } from "../../../../../types/iya_tidak";
import { MatakuliahKurikulumPayload } from "../../../../../types/matakuliah_kurikulum";
import type { StatusMkKurikulum } from "../../../../../types/status_mk_kurikulum";
import { KurikulumProdiPayload } from "../../../../../types/kurikulum_prodi";
import { IsIya, PrismaClient } from "../../../../../../generated/prisma/client";
import { DateHelper } from "../../../../common/date";
import { SkalaNilaiKurikulum, SkalaNilaiKurikulumPayload } from "../../../../../types/skala_nilai_kurikulum";
import { fetchSevimaWithRetry, readSyncState, writeSyncState } from "../../../../helpers/sevima-sync.helper";
import { forgetByPattern, remember } from "../../../../helpers/redis/cache";
import { buildCacheKey } from "../../../../helpers/redis/cache-key";
import { sanitizeNumericString, sanitizeString } from "../../../../common/helper";
import { MatakuliahPrasyaratPayload } from "../../../../../types/matakuliah_prasyarat";
import { KonsentrasiProgramStudi } from "../../../../../types/konsentrasi_program_studi";
import { KonsentrasiMatakuliahPayload } from "../../../../../types/konsentrasi_matakuliah";
import { JenisKurikulum } from "../../../../../types/jenis_kurikulum";
import { PredikatKelulusanPayload } from "../../../../../types/predikat_kelulusan";
import { ID_SKALA_NILAI_C } from "./constants";

export const getAllService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as Omit<querystring, "id_program_studi"> & {
      id_tahun_kurikulum: string;
      id_program_studi: string;
      jenis: JenisKurikulum;
   };

   const take = Number(query.limit);
   const skip = Number(take) * Number(query.page);
   const filter = {
      search: sanitizeString(query.search) ?? "",
      id_tahun_kurikulum: sanitizeString(query.id_tahun_kurikulum) ?? "",
      id_program_studi: sanitizeString(query.id_program_studi) ?? "",
      jenis: query.jenis as JenisKurikulum,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllRepository(prisma, take, skip, filter),
   });

   return reply.send({
      success: true,
      ...data,
   });
};

export const getDetailService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDetailRepository(prisma, params.id),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const data = await remember({
      key: buildCacheKey(request),
      callback: () => getOptionsRepository(prisma),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const getOptionsMatakuliahKurikulumService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_program_studi: string; id_tahun_kurikulum: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: () => getOptionsMatakuliahKurikulumRepository(prisma, query.id_program_studi, query.id_tahun_kurikulum),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const createMatakuliahKurikulumService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as MatakuliahKurikulumPayload & {
      matakuliah: { value: number; label: string };
   };
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   await prisma.$transaction(async (tx) => {
      const duplicate = await uniqueMatakuliahKurikulum(
         tx as PrismaClient,
         body.id_program_studi,
         body.id_matakuliah,
         body.id_kurikulum_prodi,
      );

      if (duplicate) {
         validationError.errors.matakuliah = "Mata kuliah sudah terdaftar";
         return;
      }

      await createMatakuliahKurikulumRepository(tx as PrismaClient, {
         id_program_studi: body.id_program_studi,
         id_matakuliah: String(body.id_matakuliah),
         semester: body.semester,
         nilai_min: body.nilai_min,
         status: body.status as StatusMkKurikulum,
         id_kurikulum_prodi: body.id_kurikulum_prodi,
         create_at: DateHelper.now(),
         user_modified: username,
         is_paket: body.is_paket as IyaTidak,
      });
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern("GET:/perkuliahan/kurikulum/kurikulum-prodi*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
   });
};

export const getAllMatakuliahKurikulumService = async (prisma: any, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_kurikulum_prodi: string; id_program_studi: string };

   const filter = {
      id_kurikulum_prodi: query.id_kurikulum_prodi,
      id_program_studi: query.id_program_studi,
   };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getAllMatakuliahKurikulumRepository(prisma, filter),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const deleteMatakuliahKurikulumService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteMatakuliahKurikulumRepository(prisma, params.id);

   await forgetByPattern("GET:/perkuliahan/kurikulum/kurikulum-prodi*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus",
   });
};

export const updateService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const body = request.body as KurikulumProdiPayload;
   const username = request.user?.preferred_username;

   await updateRepository(prisma, params.id, {
      id_tahun_kurikulum: body.id_tahun_kurikulum,
      id_program_studi: body.id_program_studi,
      jenis: body.jenis as JenisKurikulum,
      user_modified: username,
   });

   await forgetByPattern("GET:/perkuliahan/kurikulum/kurikulum-prodi*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
      data: {
         redirect: true,
         id_kurikulum_prodi: params.id,
      },
   });
};

export const createService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as KurikulumProdiPayload;
   const username = request.user?.preferred_username;

   let validationError: Record<string, any> | null = {
      success: false,
      message: "Validasi gagal",
      errors: {},
   };

   let id_kurikulum_prodi = "";

   await prisma.$transaction(async (tx) => {
      const duplicate = await kurikulumProdiUnique(tx as PrismaClient, body.id_tahun_kurikulum, body.id_program_studi);

      if (duplicate) {
         validationError.errors.id_tahun_kurikulum = "Tahun sudah terdaftar";
         validationError.errors.id_program_studi = "Program studi sudah terdaftar";
         return;
      }

      const create = await createRepository(tx as PrismaClient, {
         id_tahun_kurikulum: body.id_tahun_kurikulum,
         id_program_studi: body.id_program_studi,
         create_at: new Date(),
         user_modified: username,
      });

      id_kurikulum_prodi = create.id;
   });

   if (Object.keys(validationError.errors).length > 0) {
      return reply.status(400).send(validationError);
   }

   await forgetByPattern("GET:/perkuliahan/kurikulum/kurikulum-prodi*");

   return reply.send({
      success: true,
      message: "Data berhasil ditambahkan.",
      data: {
         redirect: true,
         id_kurikulum_prodi,
      },
   });
};

export const getSkalaNilaiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_kurikulum_prodi: string; id_tahun_kurikulum: string };
   const username = request.user?.preferred_username;

   const [existData, referensiData, data] = await Promise.all([
      checkExistSkalaNilaiRepository(prisma, query.id_kurikulum_prodi),
      getReferensiSkalaNilai(prisma),
      getSkalaNilaiRepository(prisma, query.id_kurikulum_prodi),
   ]);

   let responseData = data;

   if (!existData) {
      const payloadSkalaNilai: SkalaNilaiKurikulumPayload[] = referensiData.map((item) => ({
         id_skala_nilai: item.id,
         id_tahun_kurikulum: query.id_tahun_kurikulum,
         id_kurikulum_prodi: query.id_kurikulum_prodi,
         bobot: Number(item.bobot),
         nilai_bawah: Number(item.nilai_bawah),
         nilai_atas: Number(item.nilai_atas),
         user_modified: username,
      }));

      responseData = await generateSkalaNilaiKurikulumRepository(prisma, payloadSkalaNilai);
   }

   return reply.send({
      success: true,
      data: responseData,
   });
};

export const updateSkalaNilaiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as { skala_nilai: Array<SkalaNilaiKurikulum> };
   const username = request.user?.preferred_username;

   const payload = body.skala_nilai.map((item) => ({
      ...item,
      update_at: DateHelper.now(),
      user_modified: username,
   }));

   await updateSkalaNilaiRepository(prisma, payload);
   await forgetByPattern("GET:/perkuliahan/kurikulum/kurikulum-prodi*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const getDetailMatakuliahKurikulumService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: () => getDetailMatakuliahKurikulumRepository(prisma, params.id),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const updateMatakuliahKurikulumService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const username = request.user?.preferred_username;
   const body = request.body as MatakuliahKurikulumPayload & {
      matakuliah: {
         value: string;
         label: string;
      };
      prasyarat: {
         id: string;
         id_jenis_syarat_matkul_prasyarat: string;
         checked: boolean;
      }[];
      konsentrasi: Array<KonsentrasiProgramStudi & { checked: boolean }>;
   };

   await prisma.$transaction(async (tx) => {
      await updateMatakuliahKurikulumDetailRespository(tx as PrismaClient, params.id, {
         id_program_studi: body.id_program_studi,
         id_matakuliah: String(body.id_matakuliah),
         semester: Number(body.semester),
         nilai_min: String(body.nilai_min),
         status: sanitizeString(body.status) as StatusMkKurikulum,
         id_kurikulum_prodi: body.id_kurikulum_prodi,
         user_modified: username,
         is_paket: sanitizeString(body.is_paket) as IyaTidak,
         topik: sanitizeString(body.topik) ?? "",
         kompetensi_dasar: sanitizeString(body.kompetensi_dasar) ?? "",
         genap_ganjil: Number(body.semester) % 2 === 0 ? "genap" : "ganjil",
      });

      const falseIDKonsentrasi = body.konsentrasi.filter((e) => e.checked === false);
      if (falseIDKonsentrasi.length > 0) {
         await deleteKonsentrasiMatakuliahRepository(
            tx as PrismaClient,
            params.id,
            falseIDKonsentrasi.map((item) => item.id),
         );
      }

      const payloadKonsentrasi: KonsentrasiMatakuliahPayload[] = [];

      for (const item of body.konsentrasi.filter((e) => e.checked === true)) {
         payloadKonsentrasi.push({
            id_kurikulum_prodi: body.id_kurikulum_prodi,
            id_matakuliah_kurikulum: params.id,
            id_konsentrasi_program_studi: item.id,
            create_at: DateHelper.now(),
            user_modified: username,
         });
      }

      if (payloadKonsentrasi.length > 0) {
         await syncKonsentrasiMatakuliahRepository(tx as PrismaClient, payloadKonsentrasi);
      }

      const parentPrasyarat = await submitParentPrasyaratRepository(tx as PrismaClient, {
         id_matakuliah_kurikulum: params.id,
      });

      const falseIDPrasyarat = body.prasyarat.filter((e) => e.checked === false);
      if (falseIDPrasyarat.length > 0) {
         await deleteMatakuliahPrasyaratKurikulumRepository(
            tx as PrismaClient,
            parentPrasyarat.id,
            falseIDPrasyarat.map((item) => item.id),
         );
      }

      const payloadMatakuliahPrasyarat: MatakuliahPrasyaratPayload[] = [];

      for (const item of body.prasyarat.filter((e) => e.checked === true)) {
         payloadMatakuliahPrasyarat.push({
            id_parent_prasyarat: parentPrasyarat.id,
            id_matakuliah_kurikulum: item.id,
            id_jenis_syarat_matkul_prasyarat: item.id_jenis_syarat_matkul_prasyarat,
            user_modified: username,
         });
      }

      if (payloadMatakuliahPrasyarat.length > 0) {
         await submitMatakuliahKurikulumPrasyaratRepository(tx as PrismaClient, payloadMatakuliahPrasyarat);
      }
   });

   await forgetByPattern("GET:/perkuliahan/kurikulum/kurikulum-prodi*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const deleteMatakuliahPrasyaratKurikulumService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };
   const query = request.query as { id_matakuliah_kurikulum: string };

   await forgetByPattern("GET:/perkuliahan/kurikulum/kurikulum-prodi*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const deleteMatakuliahKonsentrasiKurikulumService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id: string };

   await deleteMatakuliahKonsentrasiKurikulumRepository(prisma, params.id);
   await forgetByPattern("GET:/perkuliahan/kurikulum/kurikulum-prodi*");

   return reply.send({
      success: true,
      message: "Data berhasil dihapus.",
   });
};

export const getSevimaKurikulumProdiService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;

   let page = Math.max(readSyncState().lastPage["kurikulum"] - 1, 1);
   let hasMore = true;

   while (hasMore) {
      const response = await fetchSevimaWithRetry<{
         data: Array<{
            attributes: Record<string, string>;
         }>;
      }>({
         endpoint: "kurikulum",
         query: { page },
      });

      if (response.data.length === 0) {
         hasMore = false;
         break;
      }

      const validData = response.data.filter((item) => {
         const a = item.attributes;
         return a.id_program_studi && a.kode_mata_kuliah && a.semester && a.id_kurikulum;
      });

      if (validData.length === 0) {
         page += 1;
         continue;
      }

      const mappingKodeProdi = validData
         .map((item) => item.attributes.id_program_studi)
         .filter((kode): kode is string => kode !== undefined);
      const mappingKodeMK = validData.map((item) => item.attributes.kode_mata_kuliah).filter((kode): kode is string => kode !== undefined);

      const [daftarProgramStudi, daftarMatakuliah] = await Promise.all([
         getDaftarProgramStudiRepository(prisma, mappingKodeProdi),
         getDaftarMatakuliahRepository(prisma, mappingKodeMK),
      ]);

      const IDProgramStudi: Record<string, string> = Object.fromEntries(daftarProgramStudi.map((item) => [item.kode, item.id]));
      const IDKurikulum: Record<string, Record<string, string>> = Object.fromEntries(
         daftarProgramStudi.map((programStudi) => [
            programStudi.kode,
            Object.fromEntries(programStudi.kurikulum_prodi.map((kurikulum) => [kurikulum.tahun_kurikulum.tahun, kurikulum.id])),
         ]),
      );

      const IDMatakuliah: Record<string, string> = Object.fromEntries(daftarMatakuliah.map((item) => [item.kode, item.id]));

      const payload = validData.flatMap((item) => {
         const id_program_studi = IDProgramStudi[item.attributes.id_program_studi];
         const id_matakuliah = IDMatakuliah[item.attributes.kode_mata_kuliah];
         const id_kurikulum = IDKurikulum[item.attributes.id_program_studi]?.[item.attributes.id_kurikulum];
         if (!id_program_studi || !id_matakuliah || !id_kurikulum) return [];
         return [
            {
               id_program_studi,
               id_matakuliah,
               semester: Number(item.attributes.semester),
               nilai_min: ID_SKALA_NILAI_C,
               status: (item.attributes.wajib_pilihan === "W" ? "WAJIB" : "PILIHAN") as StatusMkKurikulum,
               id_kurikulum_prodi: id_kurikulum,
               user_modified: username,
               is_paket: (item.attributes.is_paket === "1" ? "IYA" : "TIDAK") as IyaTidak,
               create_at: DateHelper.now(),
            },
         ];
      });

      if (payload.length > 0) {
         await handleDownloadKurikulumProdiRepository(prisma, payload);
      }

      writeSyncState("kurikulum", page);

      page += 1;

      await new Promise((resolve) => setTimeout(resolve, 1000));
   }

   writeSyncState("kurikulum", 1);

   return reply.send({
      success: true,
      message: "Data berhasil di download dari Sevima",
   });
};

export const submitMatakuliahKurikulumPrasyaratService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const body = request.body as {
      id_matakuliah_kurikulum: string;
      matakuliah_prasyarat: {
         id: string;
         jenis: string;
      }[];
   };
   const username = request.user?.preferred_username;

   await prisma.$transaction(async (tx) => {
      const parentPrasyarat = await submitParentPrasyaratRepository(tx as PrismaClient, {
         id_matakuliah_kurikulum: String(body.id_matakuliah_kurikulum),
      });

      const payloadMatakuliahPrasyarat: MatakuliahPrasyaratPayload[] = [];

      for (const item of body.matakuliah_prasyarat) {
         payloadMatakuliahPrasyarat.push({
            id_parent_prasyarat: parentPrasyarat.id,
            id_matakuliah_kurikulum: item.id,
            id_jenis_syarat_matkul_prasyarat: item.jenis,
            create_at: DateHelper.now(),
            user_modified: username,
         });
      }

      if (payloadMatakuliahPrasyarat.length > 0) {
         await submitMatakuliahKurikulumPrasyaratRepository(tx as PrismaClient, payloadMatakuliahPrasyarat);
      }
   });

   await forgetByPattern("GET:/perkuliahan/kurikulum/kurikulum-prodi*");

   return reply.send({
      success: true,
      message: "Data berhasil disimpan.",
   });
};

export const updateSkalaNilaiKurikulumService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const params = request.params as { id_skala_nilai_kurikulum: string };
   const body = request.body as SkalaNilaiKurikulumPayload;
   const username = request.user?.preferred_username;

   await updateSkalaNilaiKurikulumRepository(prisma, params.id_skala_nilai_kurikulum, {
      id_skala_nilai: body.id_skala_nilai,
      id_tahun_kurikulum: body.id_tahun_kurikulum,
      id_kurikulum_prodi: body.id_kurikulum_prodi,
      bobot: Number(body.bobot),
      nilai_bawah: Number(body.nilai_bawah),
      nilai_atas: Number(body.nilai_atas),
      user_modified: username,
      keterangan: sanitizeString(body.keterangan) ?? "",
      is_default: body.is_default as IsIya,
   });

   await forgetByPattern("GET:/perkuliahan/kurikulum/kurikulum-prodi*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};

export const getDaftarPredikatKelulusanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const query = request.query as { id_kurikulum_prodi: string };

   const data = await remember({
      key: buildCacheKey(request),
      callback: async () => await getDaftarPredikatKelulusanRepository(prisma, query.id_kurikulum_prodi),
   });

   return reply.send({
      success: true,
      data,
   });
};

export const submitPredikatKelulusanService = async (prisma: PrismaClient, request: FastifyRequest, reply: FastifyReply) => {
   const username = request.user?.preferred_username;
   const body = request.body as { id_kurikulum_prodi: string; predikat_kelulusan: PredikatKelulusanPayload[] };

   const payload: PredikatKelulusanPayload[] = [];

   for (const item of body.predikat_kelulusan) {
      payload.push({
         id_kurikulum_prodi: body.id_kurikulum_prodi,
         kode: sanitizeString(item.kode) ?? "",
         nama_id: sanitizeString(item.nama_id) ?? "",
         nama_en: sanitizeString(item.nama_en) ?? "",
         ipk_minimal: Number(item.ipk_minimal),
         ipk_maksimal: Number(item.ipk_maksimal),
         masa_studi: Number(sanitizeNumericString(item.masa_studi) ?? 0),
         user_modified: username,
      });
   }

   if (payload.length > 0) {
      await upsertPredikatKelulusanRepository(prisma, body.id_kurikulum_prodi, payload);
   }

   await forgetByPattern("GET:/perkuliahan/kurikulum/kurikulum-prodi*");

   return reply.send({
      success: true,
      message: "Data berhasil diperbaharui.",
   });
};
