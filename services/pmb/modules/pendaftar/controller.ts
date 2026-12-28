import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { getBerkasAdminService, unduhBerkasAdminService, verifikasiBerkasService } from "./berkas";
import { getFotoAdminService, verifikasiFotoService } from "./foto";
import { getNilaiPendaftarService } from "./nilai";
import { batalLunasFormulirService, tandaiLunasFormulirService } from "./tagihan";
import { CATATAN_MAKS } from "./verifikasi-berkas";
import { responseDataTable, responseLists, responseSubmitSuccess, responseSuccess } from "../../common/schema";
import {
   id_all_pt,
   id_pendaftar,
   id_pilihan_prodi_pendaftar,
   payloadAyahPendaftar,
   payloadIbuPendaftar,
   payloadPendidikanPendaftar,
   payloadWaliPendaftar,
   payloadCreatePendaftar,
   payloadCreatePilihanProdiPendaftar,
   payloadUpdatePendaftar,
   payloadUpdatePilihanProdiPendaftar,
   payloadUrutanPilihanProdiPendaftar,
   queryCariPendidikan,
   queryCariWilayah,
   queryPendaftar,
   queryPilihanProdiPendaftar,
} from "./schema";
import {
   cariPerguruanTinggiService,
   cariSekolahService,
   cariWilayahService,
   getProdiPerguruanTinggiService,
   getKeluargaService,
   getPendidikanFormOptionsService,
   getPendidikanService,
   upsertPendidikanService,
   upsertKeluargaService,
   createPilihanProdiService,
   createService,
   deletePilihanProdiService,
   deleteService,
   getAllPilihanProdiService,
   getAllService,
   getDetailPilihanProdiService,
   getDetailService,
   getFormOptionsService,
   updatePilihanProdiService,
   updateUrutanPilihanProdiService,
   updateService,
} from "./service";

/** Body simpan per anggota keluarga; ayah, ibu, dan wali punya kolom wajib berbeda. */
const payloadKeluarga = {
   ayah: payloadAyahPendaftar,
   ibu: payloadIbuPendaftar,
   wali: payloadWaliPendaftar,
} as const;

export const pendaftarController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Pendaftar"],
            querystring: queryPendaftar,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.get(
      "/form-options",
      {
         schema: {
            tags: ["Pendaftar"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );

   fastify.get(
      "/cari-wilayah",
      {
         schema: {
            tags: ["Pendaftar"],
            querystring: queryCariWilayah,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await cariWilayahService(prisma, request, reply),
   );

   fastify.get(
      "/:id_pendaftar",
      {
         schema: {
            tags: ["Pendaftar"],
            params: id_pendaftar,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.post(
      "",
      {
         schema: {
            tags: ["Pendaftar"],
            body: payloadCreatePendaftar,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_pendaftar",
      {
         schema: {
            tags: ["Pendaftar"],
            params: id_pendaftar,
            body: payloadUpdatePendaftar,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_pendaftar",
      {
         schema: {
            tags: ["Pendaftar"],
            params: id_pendaftar,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               schema: {
                  tags: ["Pendaftar"],
                  querystring: queryPilihanProdiPendaftar,
                  response: {
                     200: responseDataTable,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllPilihanProdiService(prisma, request, reply),
         );

         fastify.get(
            "/:id_pilihan_prodi_pendaftar",
            {
               schema: {
                  tags: ["Pendaftar"],
                  params: id_pilihan_prodi_pendaftar,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailPilihanProdiService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Pendaftar"],
                  body: payloadCreatePilihanProdiPendaftar,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createPilihanProdiService(prisma, request, reply),
         );

         fastify.put(
            "/urutan",
            {
               schema: {
                  tags: ["Pendaftar"],
                  body: payloadUrutanPilihanProdiPendaftar,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updateUrutanPilihanProdiService(prisma, request, reply),
         );

         fastify.put(
            "/:id_pilihan_prodi_pendaftar",
            {
               schema: {
                  tags: ["Pendaftar"],
                  params: id_pilihan_prodi_pendaftar,
                  body: payloadUpdatePilihanProdiPendaftar,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updatePilihanProdiService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_pilihan_prodi_pendaftar",
            {
               schema: {
                  tags: ["Pendaftar"],
                  params: id_pilihan_prodi_pendaftar,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deletePilihanProdiService(prisma, request, reply),
         );
      },
      { prefix: "/pilihan-program-studi" },
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "/:id_pendaftar",
            {
               schema: {
                  tags: ["Pendaftar"],
                  params: id_pendaftar,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getKeluargaService(prisma, request, reply),
         );

         for (const jenis of ["ayah", "ibu", "wali"] as const) {
            const upsert = upsertKeluargaService(jenis);

            fastify.put(
               `/${jenis}/:id_pendaftar`,
               {
                  schema: {
                     tags: ["Pendaftar"],
                     params: id_pendaftar,
                     body: payloadKeluarga[jenis],
                     response: {
                        200: responseSubmitSuccess,
                     },
                  },
               },
               async (request: FastifyRequest, reply: FastifyReply) => await upsert(prisma, request, reply),
            );
         }
      },
      { prefix: "/keluarga" },
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "/cari-sekolah",
            {
               schema: {
                  tags: ["Pendaftar"],
                  querystring: queryCariPendidikan,
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await cariSekolahService(prisma, request, reply),
         );

         fastify.get(
            "/cari-perguruan-tinggi",
            {
               schema: {
                  tags: ["Pendaftar"],
                  querystring: queryCariPendidikan,
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await cariPerguruanTinggiService(prisma, request, reply),
         );

         fastify.get(
            "/prodi-perguruan-tinggi/:id_all_pt",
            {
               schema: {
                  tags: ["Pendaftar"],
                  params: id_all_pt,
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getProdiPerguruanTinggiService(prisma, request, reply),
         );

         fastify.get(
            "/form-options/:id_pendaftar",
            {
               schema: {
                  tags: ["Pendaftar"],
                  params: id_pendaftar,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getPendidikanFormOptionsService(prisma, request, reply),
         );

         fastify.get(
            "/:id_pendaftar",
            {
               schema: {
                  tags: ["Pendaftar"],
                  params: id_pendaftar,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getPendidikanService(prisma, request, reply),
         );

         fastify.put(
            "/:id_pendaftar",
            {
               schema: {
                  tags: ["Pendaftar"],
                  params: id_pendaftar,
                  body: payloadPendidikanPendaftar,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await upsertPendidikanService(prisma, request, reply),
         );
      },
      { prefix: "/pendidikan" },
   );

   // Berkas administrasi yang diunggah pendaftar lewat portal; admin melihat, mengunduh, dan memverifikasi.
   fastify.register(
      async (fastify) => {
         fastify.get(
            "/:id_pendaftar",
            { schema: { tags: ["Pendaftar"], params: id_pendaftar, response: { 200: responseSuccess } } },
            async (request: FastifyRequest, reply: FastifyReply) => await getBerkasAdminService(prisma, request, reply),
         );

         fastify.get(
            "/:id_pendaftar/:id_syarat_pendaftaran/unduh",
            {
               schema: {
                  tags: ["Pendaftar"],
                  params: {
                     type: "object",
                     required: ["id_pendaftar", "id_syarat_pendaftaran"],
                     properties: { id_pendaftar: { type: "string", format: "uuid" }, id_syarat_pendaftaran: { type: "string", format: "uuid" } },
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await unduhBerkasAdminService(prisma, request, reply),
         );

         fastify.put(
            "/:id_pendaftar/:id_syarat_pendaftaran/verifikasi",
            {
               schema: {
                  tags: ["Pendaftar"],
                  params: {
                     type: "object",
                     required: ["id_pendaftar", "id_syarat_pendaftaran"],
                     properties: { id_pendaftar: { type: "string", format: "uuid" }, id_syarat_pendaftaran: { type: "string", format: "uuid" } },
                  },
                  body: {
                     type: "object",
                     required: ["status", "id_berkas", "diperbarui"],
                     additionalProperties: false,
                     properties: {
                        status: { type: "string", enum: ["VALID", "TIDAK_VALID"] },
                        catatan: { type: ["string", "null"], maxLength: CATATAN_MAKS },
                        id_berkas: { type: "string", format: "uuid" },
                        diperbarui: { type: "string", format: "date-time" },
                     },
                  },
                  response: { 200: responseSubmitSuccess },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await verifikasiBerkasService(prisma, request, reply),
         );
      },
      { prefix: "/berkas" },
   );

   // Pas foto pendaftar; gambar dialirkan dari Drive, tautan Drive tidak pernah dikirim.
   fastify.register(
      async (fastify) => {
         fastify.get(
            "/:id_pendaftar",
            { config: { rateLimit: { max: 300, timeWindow: "1 minute" } }, schema: { tags: ["Pendaftar"], params: id_pendaftar } },
            async (request: FastifyRequest, reply: FastifyReply) => await getFotoAdminService(prisma, request, reply),
         );

         fastify.put(
            "/:id_pendaftar/verifikasi",
            {
               schema: {
                  tags: ["Pendaftar"],
                  params: id_pendaftar,
                  body: {
                     type: "object",
                     required: ["status", "diperbarui"],
                     additionalProperties: false,
                     properties: {
                        status: { type: "string", enum: ["VALID", "TIDAK_VALID"] },
                        catatan: { type: ["string", "null"], maxLength: CATATAN_MAKS },
                        diperbarui: { type: "string", format: "date-time" },
                     },
                  },
                  response: { 200: responseSubmitSuccess },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await verifikasiFotoService(prisma, request, reply),
         );
      },
      { prefix: "/foto" },
   );

   fastify.put(
      "/:id_pendaftar/tagihan-formulir/lunas",
      { schema: { tags: ["Pendaftar"], params: id_pendaftar, response: { 200: responseSubmitSuccess } } },
      async (request: FastifyRequest, reply: FastifyReply) => await tandaiLunasFormulirService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_pendaftar/tagihan-formulir/lunas",
      { schema: { tags: ["Pendaftar"], params: id_pendaftar, response: { 200: responseSubmitSuccess } } },
      async (request: FastifyRequest, reply: FastifyReply) => await batalLunasFormulirService(prisma, request, reply),
   );

   fastify.get(
      "/nilai/:id_pendaftar",
      { schema: { tags: ["Pendaftar"], params: id_pendaftar } },
      async (request: FastifyRequest, reply: FastifyReply) => await getNilaiPendaftarService(prisma, request, reply),
   );
};
