import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseLists, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import {
   cariWilayahQuerySchema,
   daftarMitraQuerySchema,
   id_instansi,
   id_pembimbing_instansi,
   id_posisi_pekerjaan_mitra,
   payloadDaftarMitra,
   payloadPembimbingInstansi,
   payloadPosisiPekerjaanMitra,
   pembimbingInstansiQuerySchema,
   posisiPekerjaanQuerySchema,
} from "./schema";
import {
   cariWilayahService,
   createPosisiPekerjaanService,
   deletePosisiPekerjaanService,
   getAllPosisiPekerjaanService,
   getDetailPosisiPekerjaanService,
   getFormOptionsPosisiPekerjaanService,
   updatePosisiPekerjaanService,
   createPembimbingInstansiService,
   deletePembimbingInstansiService,
   getAllPembimbingInstansiService,
   getDetailPembimbingInstansiService,
   getFormOptionsPembimbingInstansiService,
   updatePembimbingInstansiService,
   createService,
   deleteService,
   getAllService,
   getDetailService,
   getFormOptionsService,
   updateService,
   uploadMouService,
} from "./service";

export const dataPelengkapMitraDaftarMitraController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Data Pelengkap"],
            querystring: daftarMitraQuerySchema,
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.post(
      "",
      {
         schema: {
            tags: ["Data Pelengkap"],
            body: payloadDaftarMitra,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.get(
      "/form-options",
      {
         schema: {
            tags: ["Data Pelengkap"],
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
            tags: ["Data Pelengkap"],
            querystring: cariWilayahQuerySchema,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await cariWilayahService(prisma, request, reply),
   );

   fastify.post(
      "/upload-mou",
      {
         schema: {
            tags: ["Data Pelengkap"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await uploadMouService(prisma, request, reply),
   );

   fastify.put(
      "/:id_instansi",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_instansi,
            body: payloadDaftarMitra,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_instansi",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_instansi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_instansi",
      {
         schema: {
            tags: ["Data Pelengkap"],
            params: id_instansi,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   // posisi pekerjaan mitra
   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               schema: {
                  tags: ["Data Pelengkap"],
                  querystring: posisiPekerjaanQuerySchema,
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllPosisiPekerjaanService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Data Pelengkap"],
                  body: payloadPosisiPekerjaanMitra,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createPosisiPekerjaanService(prisma, request, reply),
         );

         fastify.get(
            "/form-options",
            {
               schema: {
                  tags: ["Data Pelengkap"],
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsPosisiPekerjaanService(prisma, request, reply),
         );

         fastify.put(
            "/:id_posisi_pekerjaan_mitra",
            {
               schema: {
                  tags: ["Data Pelengkap"],
                  params: id_posisi_pekerjaan_mitra,
                  body: payloadPosisiPekerjaanMitra,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updatePosisiPekerjaanService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_posisi_pekerjaan_mitra",
            {
               schema: {
                  tags: ["Data Pelengkap"],
                  params: id_posisi_pekerjaan_mitra,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deletePosisiPekerjaanService(prisma, request, reply),
         );

         fastify.get(
            "/:id_posisi_pekerjaan_mitra",
            {
               schema: {
                  tags: ["Data Pelengkap"],
                  params: id_posisi_pekerjaan_mitra,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailPosisiPekerjaanService(prisma, request, reply),
         );
      },
      {
         prefix: "/posisi-pekerjaan",
      },
   );

   // pembimbing instansi
   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               schema: {
                  tags: ["Data Pelengkap"],
                  querystring: pembimbingInstansiQuerySchema,
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllPembimbingInstansiService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Data Pelengkap"],
                  body: payloadPembimbingInstansi,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createPembimbingInstansiService(prisma, request, reply),
         );

         fastify.get(
            "/form-options",
            {
               schema: {
                  tags: ["Data Pelengkap"],
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsPembimbingInstansiService(prisma, request, reply),
         );

         fastify.put(
            "/:id_pembimbing_instansi",
            {
               schema: {
                  tags: ["Data Pelengkap"],
                  params: id_pembimbing_instansi,
                  body: payloadPembimbingInstansi,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updatePembimbingInstansiService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_pembimbing_instansi",
            {
               schema: {
                  tags: ["Data Pelengkap"],
                  params: id_pembimbing_instansi,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deletePembimbingInstansiService(prisma, request, reply),
         );

         fastify.get(
            "/:id_pembimbing_instansi",
            {
               schema: {
                  tags: ["Data Pelengkap"],
                  params: id_pembimbing_instansi,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailPembimbingInstansiService(prisma, request, reply),
         );
      },
      {
         prefix: "/pembimbing",
      },
   );
};
