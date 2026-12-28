import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseLists, responseSubmitSuccess, responseSuccess } from "../../common/schema";
import {
   aktivitasMbkmQuerySchema,
   cariMahasiswaQuerySchema,
   id_aktivitas_mbkm,
   id_matakuliah_konversi_mbkm,
   id_pembimbing_aktivitas_mbkm,
   matakuliahKonversiFormOptionsQuerySchema,
   matakuliahKonversiMbkmQuerySchema,
   payloadAktivitasMbkm,
   payloadMatakuliahKonversiMbkm,
   payloadPembimbingAktivitasMbkm,
   pembimbingAktivitasMbkmQuerySchema,
} from "./schema";
import {
   cariMahasiswaService,
   createMatakuliahKonversiService,
   createPembimbingService,
   createService,
   deleteMatakuliahKonversiService,
   deletePembimbingService,
   deleteService,
   getAllMatakuliahKonversiService,
   getAllPembimbingService,
   getAllService,
   getDetailMatakuliahKonversiService,
   getDetailPembimbingService,
   getPembimbingFormOptionsService,
   getMatakuliahKonversiFormOptionsService,
   getDetailService,
   getFormOptionsService,
   updatePembimbingService,
   updateService,
   uploadFilePendukungService,
} from "./service";

export const aktivitasMbkmController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Aktivitas MBKM"],
            querystring: aktivitasMbkmQuerySchema,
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
            tags: ["Aktivitas MBKM"],
            body: payloadAktivitasMbkm,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.get(
      "/form-options",
      {
         schema: {
            tags: ["Aktivitas MBKM"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );

   fastify.get(
      "/cari-mahasiswa",
      {
         schema: {
            tags: ["Aktivitas MBKM"],
            querystring: cariMahasiswaQuerySchema,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await cariMahasiswaService(prisma, request, reply),
   );

   fastify.post(
      "/upload-file-pendukung",
      {
         schema: {
            tags: ["Aktivitas MBKM"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await uploadFilePendukungService(prisma, request, reply),
   );

   fastify.put(
      "/:id_aktivitas_mbkm",
      {
         schema: {
            tags: ["Aktivitas MBKM"],
            params: id_aktivitas_mbkm,
            body: payloadAktivitasMbkm,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_aktivitas_mbkm",
      {
         schema: {
            tags: ["Aktivitas MBKM"],
            params: id_aktivitas_mbkm,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_aktivitas_mbkm",
      {
         schema: {
            tags: ["Aktivitas MBKM"],
            params: id_aktivitas_mbkm,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               schema: {
                  tags: ["Aktivitas MBKM"],
                  querystring: matakuliahKonversiMbkmQuerySchema,
                  response: {
                     200: responseDataTable,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllMatakuliahKonversiService(prisma, request, reply),
         );

         fastify.get(
            "/form-options",
            {
               schema: {
                  tags: ["Aktivitas MBKM"],
                  querystring: matakuliahKonversiFormOptionsQuerySchema,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getMatakuliahKonversiFormOptionsService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Aktivitas MBKM"],
                  body: payloadMatakuliahKonversiMbkm,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createMatakuliahKonversiService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_matakuliah_konversi_mbkm",
            {
               schema: {
                  tags: ["Aktivitas MBKM"],
                  params: id_matakuliah_konversi_mbkm,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deleteMatakuliahKonversiService(prisma, request, reply),
         );

         fastify.get(
            "/:id_matakuliah_konversi_mbkm",
            {
               schema: {
                  tags: ["Aktivitas MBKM"],
                  params: id_matakuliah_konversi_mbkm,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailMatakuliahKonversiService(prisma, request, reply),
         );
      },
      {
         prefix: "/matakuliah-konversi",
      },
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               schema: {
                  tags: ["Aktivitas MBKM"],
                  querystring: pembimbingAktivitasMbkmQuerySchema,
                  response: {
                     200: responseDataTable,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllPembimbingService(prisma, request, reply),
         );

         fastify.get(
            "/form-options",
            {
               schema: {
                  tags: ["Aktivitas MBKM"],
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getPembimbingFormOptionsService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Aktivitas MBKM"],
                  body: payloadPembimbingAktivitasMbkm,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createPembimbingService(prisma, request, reply),
         );

         fastify.put(
            "/:id_pembimbing_aktivitas_mbkm",
            {
               schema: {
                  tags: ["Aktivitas MBKM"],
                  params: id_pembimbing_aktivitas_mbkm,
                  body: payloadPembimbingAktivitasMbkm,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updatePembimbingService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_pembimbing_aktivitas_mbkm",
            {
               schema: {
                  tags: ["Aktivitas MBKM"],
                  params: id_pembimbing_aktivitas_mbkm,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deletePembimbingService(prisma, request, reply),
         );

         fastify.get(
            "/:id_pembimbing_aktivitas_mbkm",
            {
               schema: {
                  tags: ["Aktivitas MBKM"],
                  params: id_pembimbing_aktivitas_mbkm,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailPembimbingService(prisma, request, reply),
         );
      },
      {
         prefix: "/pembimbing",
      },
   );
};
