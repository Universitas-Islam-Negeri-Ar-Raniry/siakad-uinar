import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseLists, responseSubmitSuccess, responseSuccess } from "../../../common/schema";
import {
   cariInstansiService,
   cariMahasiswaService,
   createPembimbingService,
   createPesertaService,
   createRincianKegiatanService,
   createService,
   deletePembimbingService,
   deletePesertaService,
   deleteRincianKegiatanService,
   deleteService,
   getAllService,
   getDaftarPembimbingService,
   getDaftarPesertaService,
   getDetailPembimbingService,
   getDetailPesertaService,
   getDetailRincianKegiatanService,
   getDetailService,
   getOptionsFormsPembimbingService,
   getOptionsFormsRincianKegiatanService,
   getOptionsFormsService,
   getOptionsSebaranProdiService,
   getOptionsService,
   getRincianKegiatanService,
   getSebaranProdiService,
   submitSebaranProdiService,
   updatePembimbingService,
   updatePesertaService,
   updateRincianKegiatanService,
   updateService,
} from "./service";
import {
   id_kegiatan_pendukung,
   id_pembimbing_kegiatan_pendukung,
   id_periode,
   id_peserta_kegiatan_pendukung,
   id_rincian_kegiatan_pendukung,
   payloadKegiatanPendukung,
   payloadPembimbingKegiatanPendukung,
   payloadPeserta,
   payloadRincianKegiatanPendukung,
   payloadSebaranProdi,
   search,
} from "./schema";

export const perkuliahanKegiatanPendukungController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [paginationQuerySchema],
            },
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.get(
      "/options",
      {
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsService(prisma, request, reply),
   );

   fastify.get(
      "/options-forms",
      {
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsFormsService(prisma, request, reply),
   );

   fastify.get(
      "/cari-instansi",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               type: "object",
               required: ["search"],
               properties: {
                  search: { type: "string", minLength: 1 },
               },
               additionalProperties: false,
            },
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await cariInstansiService(prisma, request, reply),
   );

   fastify.post(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: payloadKegiatanPendukung,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.get(
      "/:id_kegiatan_pendukung",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_kegiatan_pendukung,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.put(
      "/:id_kegiatan_pendukung",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_kegiatan_pendukung,
            body: payloadKegiatanPendukung,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_kegiatan_pendukung",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_kegiatan_pendukung,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/data-kegiatan/options-sebaran-prodi",
      {
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsSebaranProdiService(prisma, request, reply),
   );

   fastify.get(
      "/data-kegiatan/sebaran-prodi",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: id_kegiatan_pendukung,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getSebaranProdiService(prisma, request, reply),
   );

   fastify.post(
      "/data-kegiatan",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: payloadSebaranProdi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await submitSebaranProdiService(prisma, request, reply),
   );

   fastify.get(
      "/peserta",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [paginationQuerySchema, id_kegiatan_pendukung, id_periode],
            },
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDaftarPesertaService(prisma, request, reply),
   );

   fastify.get(
      "/peserta/cari-mahasiswa",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: search,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await cariMahasiswaService(prisma, request, reply),
   );

   fastify.post(
      "/peserta",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: payloadPeserta,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createPesertaService(prisma, request, reply),
   );

   fastify.put(
      "/peserta/:id_peserta_kegiatan_pendukung",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_peserta_kegiatan_pendukung,
            body: payloadPeserta,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updatePesertaService(prisma, request, reply),
   );

   fastify.delete(
      "/peserta/:id_peserta_kegiatan_pendukung",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_peserta_kegiatan_pendukung,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deletePesertaService(prisma, request, reply),
   );

   fastify.get(
      "/peserta/:id_peserta_kegiatan_pendukung",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_peserta_kegiatan_pendukung,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailPesertaService(prisma, request, reply),
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "/options-forms",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getOptionsFormsPembimbingService(prisma, request, reply),
         );

         fastify.get(
            "",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: id_kegiatan_pendukung,
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDaftarPembimbingService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  body: payloadPembimbingKegiatanPendukung,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createPembimbingService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_pembimbing_kegiatan_pendukung",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_pembimbing_kegiatan_pendukung,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deletePembimbingService(prisma, request, reply),
         );

         fastify.get(
            "/:id_pembimbing_kegiatan_pendukung",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_pembimbing_kegiatan_pendukung,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailPembimbingService(prisma, request, reply),
         );

         fastify.put(
            "/:id_pembimbing_kegiatan_pendukung",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_pembimbing_kegiatan_pendukung,
                  body: payloadPembimbingKegiatanPendukung,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updatePembimbingService(prisma, request, reply),
         );
      },
      { prefix: "/pembimbing" },
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: {
                     allOf: [paginationQuerySchema, id_kegiatan_pendukung],
                  },
                  response: {
                     200: responseDataTable,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getRincianKegiatanService(prisma, request, reply),
         );

         fastify.get(
            "/options-forms",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: id_kegiatan_pendukung,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getOptionsFormsRincianKegiatanService(prisma, request, reply),
         );

         fastify.get(
            "/:id_rincian_kegiatan_pendukung",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_rincian_kegiatan_pendukung,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailRincianKegiatanService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  body: payloadRincianKegiatanPendukung,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createRincianKegiatanService(prisma, request, reply),
         );

         fastify.put(
            "/:id_rincian_kegiatan_pendukung",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_rincian_kegiatan_pendukung,
                  body: payloadRincianKegiatanPendukung,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updateRincianKegiatanService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_rincian_kegiatan_pendukung",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_rincian_kegiatan_pendukung,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deleteRincianKegiatanService(prisma, request, reply),
         );
      },
      { prefix: "/rincian-kegiatan" },
   );
};
