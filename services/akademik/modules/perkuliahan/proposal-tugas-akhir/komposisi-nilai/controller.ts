import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paramsIDUuidSchema, responseLists, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import { createService, deleteService, getAllService, getOptionsService } from "./service";
import { submitSchema } from "./schema";

export const perkuliahanProposalTugasAkhirKomposisiNilaiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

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
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               type: "object",
               required: ["id_tingkat_pend"],
               properties: {
                  id_tingkat_pend: { type: "string", minLength: 1 },
               },
               additionalProperties: false,
            },
            response: {
               200: responseLists,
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
            body: submitSchema,
            response: {
               200: responseSubmitSuccess,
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
};
