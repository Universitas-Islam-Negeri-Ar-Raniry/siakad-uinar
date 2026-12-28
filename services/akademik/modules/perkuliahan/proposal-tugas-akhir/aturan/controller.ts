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
   createDetailTahapService,
   createService,
   createSyaratProposalService,
   deleteService,
   deleteSyaratProposalService,
   deleteTahapAturanProposalService,
   getAllService,
   getDetailService,
   getDetailSyaratProposalService,
   getDetailTahapAturanProposalService,
   getOptionsDetailTahapService,
   getOptionsFormsService,
   getOptionsSyaratProposalService,
   getSyaratProposalService,
   getTahapAturanProposalService,
   updateDetailTahapService,
   updateService,
   updateSyaratProposalService,
} from "./service";
import { id_aturan_proposal, id_tahap_aturan_proposal, submitSchema, submitSchemaDetailTahap, submitSchemaSyaratProposal } from "./schema";

export const perkuliahanProposalTugasAkhirAturanController: FastifyPluginAsync = async (fastify) => {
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

   fastify.put(
      "/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            body: submitSchema,
            response: {
               200: responseSubmitSuccess,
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

   fastify.post(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: submitSchema,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.post(
      "/detail-tahap",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: submitSchemaDetailTahap,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createDetailTahapService(prisma, request, reply),
   );

   fastify.put(
      "/detail-tahap/:id_tahap_aturan_proposal",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_tahap_aturan_proposal,
            body: submitSchemaDetailTahap,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateDetailTahapService(prisma, request, reply),
   );

   fastify.get(
      "/options-detail-tahap",
      {
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsDetailTahapService(prisma, request, reply),
   );

   fastify.get(
      "/detail-tahap",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: id_aturan_proposal,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getTahapAturanProposalService(prisma, request, reply),
   );

   fastify.get(
      "/detail-tahap/:id_tahap_aturan_proposal",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: id_aturan_proposal,
            params: {
               allOf: [id_tahap_aturan_proposal],
            },
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailTahapAturanProposalService(prisma, request, reply),
   );

   fastify.delete(
      "/detail-tahap/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            querystring: id_aturan_proposal,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteTahapAturanProposalService(prisma, request, reply),
   );

   fastify.get(
      "/syarat-proposal-options",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: id_aturan_proposal,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsSyaratProposalService(prisma, request, reply),
   );

   fastify.post(
      "/syarat-proposal",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: submitSchemaSyaratProposal,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createSyaratProposalService(prisma, request, reply),
   );

   fastify.put(
      "/syarat-proposal/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            body: submitSchemaSyaratProposal,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateSyaratProposalService(prisma, request, reply),
   );

   fastify.delete(
      "/syarat-proposal/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            querystring: id_aturan_proposal,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteSyaratProposalService(prisma, request, reply),
   );

   fastify.get(
      "/syarat-proposal",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: id_aturan_proposal,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getSyaratProposalService(prisma, request, reply),
   );

   fastify.get(
      "/syarat-proposal/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailSyaratProposalService(prisma, request, reply),
   );
};
