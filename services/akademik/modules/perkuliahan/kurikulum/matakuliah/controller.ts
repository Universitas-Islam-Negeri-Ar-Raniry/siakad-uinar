import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import {
   paginationQuerySchema,
   paramsIDUuidSchema,
   responseDataTable,
   responseLists,
   responseSubmitSuccess,
   responseSuccess,
} from "../../../../common/schema";
import {
   createRencanaPembelajaranService,
   createService,
   deletePemetaanCPMKService,
   deleteRencanaEvaluasiService,
   deleteRencanaPembelajaranService,
   deleteService,
   getAllService,
   getDaftarRPSService,
   getDetailRencanaPembelajaranService,
   getDetailService,
   getOptionsPemetaanCPMKService,
   getOptionsRencanaEvaluasiService,
   getOptionsRencanaPembelajaranService,
   getOptionsService,
   getPemetaanCPLService,
   getPemetaanCPMKService,
   getRencanaEvaluasiService,
   getRencanaPembelajaranService,
   submitPemetaanCPMKService,
   updatePemetaanCPLService,
   updateRencanaEvaluasiService,
   updateRencanaPembelajaranService,
   updateRPSService,
   updateService,
} from "./service";
import {
   id_matakuliah,
   id_pemetaan_cpmk,
   id_periode,
   id_program_studi,
   id_rencana_pembelajaran,
   id_tahun_kurikulum,
   schemaBody,
   schemaBodyPemetaanCPMK,
   schemaBodyRencanaEvaluasi,
   schemaBodyRencanaPembelajaran,
   schemaPemetaanCPL,
   schemaUpdateRPS,
} from "./schema";

export const perkuliahanKurikulumMatakuliahController: FastifyPluginAsync = async (fastify) => {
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
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsService(prisma, reply),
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

   fastify.put(
      "/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            body: schemaBody,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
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
      "/pemetaan-cpl",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_matakuliah, id_tahun_kurikulum],
            },
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getPemetaanCPLService(prisma, request, reply),
   );

   fastify.post(
      "/pemetaan-cpl",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: schemaPemetaanCPL,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updatePemetaanCPLService(prisma, request, reply),
   );

   fastify.get(
      "/detail-rps",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_tahun_kurikulum, id_periode, id_matakuliah],
            },
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDaftarRPSService(prisma, request, reply),
   );

   fastify.post(
      "/detail-rps",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: schemaUpdateRPS,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateRPSService(prisma, request, reply),
   );

   fastify.get(
      "/rencana-pembelajaran",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_tahun_kurikulum, id_program_studi, id_periode, id_matakuliah],
            },
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getRencanaPembelajaranService(prisma, request, reply),
   );

   fastify.get(
      "/rencana-pembelajaran/options",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_matakuliah, id_tahun_kurikulum, id_program_studi],
            },
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsRencanaPembelajaranService(prisma, request, reply),
   );

   fastify.post(
      "/rencana-pembelajaran",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: schemaBodyRencanaPembelajaran,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createRencanaPembelajaranService(prisma, request, reply),
   );

   fastify.delete(
      "/rencana-pembelajaran/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteRencanaPembelajaranService(prisma, request, reply),
   );

   fastify.get(
      "/rencana-pembelajaran/:id_rencana_pembelajaran",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: {
               allOf: [id_rencana_pembelajaran],
            },
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailRencanaPembelajaranService(prisma, request, reply),
   );

   fastify.put(
      "/rencana-pembelajaran/:id_rencana_pembelajaran",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_rencana_pembelajaran,
            body: schemaBodyRencanaPembelajaran,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateRencanaPembelajaranService(prisma, request, reply),
   );

   fastify.get(
      "/pemetaan-cpmk/options",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_matakuliah, id_tahun_kurikulum],
            },
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsPemetaanCPMKService(prisma, request, reply),
   );

   fastify.get(
      "/pemetaan-cpmk",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_program_studi, id_tahun_kurikulum, id_matakuliah],
            },
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getPemetaanCPMKService(prisma, request, reply),
   );

   fastify.delete(
      "/pemetaan-cpmk/:id_pemetaan_cpmk",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_pemetaan_cpmk,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deletePemetaanCPMKService(prisma, request, reply),
   );

   fastify.post(
      "/pemetaan-cpmk",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: schemaBodyPemetaanCPMK,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await submitPemetaanCPMKService(prisma, request, reply),
   );

   fastify.get(
      "/rencana-evaluasi",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_matakuliah, id_tahun_kurikulum, id_program_studi, id_periode],
            },
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getRencanaEvaluasiService(prisma, request, reply),
   );

   fastify.get(
      "/rencana-evaluasi/options",
      {
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsRencanaEvaluasiService(prisma, request, reply),
   );

   fastify.post(
      "/rencana-evaluasi",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: schemaBodyRencanaEvaluasi,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateRencanaEvaluasiService(prisma, request, reply),
   );

   fastify.delete(
      "/rencana-evaluasi/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteRencanaEvaluasiService(prisma, request, reply),
   );
};
