import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import {
   paginationQuerySchema,
   paramsIDUuidSchema,
   responseDataTable,
   responseSubmitSuccess,
   responseSuccess,
} from "../../../../common/schema";
import {
   createManajemenCPLService,
   createManajemenPLService,
   createService,
   deleteManajemenCPLService,
   deleteManajemenPLService,
   deleteService,
   getAllManajemenCPLService,
   getAllManajemenPLService,
   getAllPemetaanCPL_MKService,
   getAllPemetaanPL_CPLService,
   getAllService,
   getDetailManajemenCPLService,
   getDetailManajemenPLService,
   getDetailService,
   getOptionsManajemenCPLService,
   getOptionsService,
   savePemetaanPL_CPLService,
   updateManajemenCPLService,
   updateManajemenPLService,
   updatePemetaanCPL_MKService,
} from "./service";
import {
   id_manajemen_capaian,
   id_program_studi,
   id_tahun_kurikulum,
   id_manajemen_pl,
   schemaBody,
   schemaBodyManajemenCPL,
   schemaBodyManajemenPL,
   schemaBodyPemetaanPLCPL,
   schemaPemetaanCPL_MK,
} from "./schema";

export const perkuliahanKurikulumManajemenCapaianController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: paginationQuerySchema,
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
            tags: ["Perkuliahan"],
            body: schemaBody,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.delete(
      "/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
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
      "/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.get(
      "/manajemen-pl",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_manajemen_capaian, id_tahun_kurikulum],
            },
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllManajemenPLService(prisma, request, reply),
   );

   fastify.post(
      "/manajemen-pl",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: schemaBodyManajemenPL,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createManajemenPLService(prisma, request, reply),
   );

   fastify.delete(
      "/manajemen-pl/:id_manajemen_pl",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_manajemen_pl,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteManajemenPLService(prisma, request, reply),
   );

   fastify.get(
      "/manajemen-pl/:id_manajemen_pl",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_manajemen_pl,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailManajemenPLService(prisma, request, reply),
   );

   fastify.put(
      "/manajemen-pl/:id_manajemen_pl",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_manajemen_pl,
            body: schemaBodyManajemenPL,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateManajemenPLService(prisma, request, reply),
   );

   fastify.get(
      "/manajemen-cpl",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_manajemen_capaian, id_tahun_kurikulum],
            },
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllManajemenCPLService(prisma, request, reply),
   );

   fastify.get(
      "/manajemen-cpl/options",
      {
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsManajemenCPLService(prisma, request, reply),
   );

   fastify.post(
      "/manajemen-cpl",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: schemaBodyManajemenCPL,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createManajemenCPLService(prisma, request, reply),
   );

   fastify.delete(
      "/manajemen-cpl/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteManajemenCPLService(prisma, request, reply),
   );

   fastify.get(
      "/manajemen-cpl/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailManajemenCPLService(prisma, request, reply),
   );

   fastify.put(
      "/manajemen-cpl/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            body: schemaBodyManajemenCPL,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateManajemenCPLService(prisma, request, reply),
   );

   fastify.get(
      "/pemetaan-pl-cpl",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_manajemen_capaian, id_tahun_kurikulum],
            },
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllPemetaanPL_CPLService(prisma, request, reply),
   );

   fastify.post(
      "/pemetaan-pl-cpl",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: schemaBodyPemetaanPLCPL,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await savePemetaanPL_CPLService(prisma, request, reply),
   );

   fastify.get(
      "/pemetaan-cpl-mk",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_program_studi, id_tahun_kurikulum, id_manajemen_capaian],
            },
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllPemetaanCPL_MKService(prisma, request, reply),
   );

   fastify.post(
      "/pemetaan-cpl-mk",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: schemaPemetaanCPL_MK,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updatePemetaanCPL_MKService(prisma, request, reply),
   );
};
