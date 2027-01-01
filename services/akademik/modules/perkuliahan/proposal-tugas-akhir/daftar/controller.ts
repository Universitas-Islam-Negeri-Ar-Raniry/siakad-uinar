import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseLists, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import {
   createBimbinganProposalService,
   createService,
   deleteService,
   getAllService,
   getBimbinganProposalService,
   getCariMahasiswaService,
   getDetailService,
   getSyaratUjianService,
   putuskanProposalService,
   updateService,
} from "./service";
import {
   cariMahasiswa,
   filterProposal,
   id_jenis_aktivitas_mahasiswa,
   id_program_studi,
   id_proposal_tugas_akhir,
   keputusanProposal,
   payloadBimbinganProposal,
   submitSchema,
   ubahProposal,
} from "./schema";
import { milikProdi } from "../../../../middleware/akses-operator";

const idProposalPembimbing = (request: FastifyRequest) =>
   (request.body as { pembimbing_proposal: { id_proposal_tugas_akhir: string }[] }).pembimbing_proposal.map(
      (item) => item.id_proposal_tugas_akhir,
   );

export const perkuliahanProposalTugasAkhirDaftarController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         config: { aksesOperator: "disaring" },
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [paginationQuerySchema, filterProposal],
            },
            response: {
               200: responseDataTable,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
   );

   fastify.get(
      "/cari-mahasiswa",
      {
         config: { aksesOperator: "disaring" },
         schema: {
            tags: ["Perkuliahan"],
            querystring: cariMahasiswa,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getCariMahasiswaService(prisma, request, reply),
   );

   fastify.post(
      "",
      {
         config: milikProdi("riwayat_pendidikan", "body"),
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

   fastify.put(
      "/status/:id_proposal_tugas_akhir",
      {
         config: milikProdi("proposal_tugas_akhir", "params"),
         schema: {
            tags: ["Perkuliahan"],
            params: id_proposal_tugas_akhir,
            body: keputusanProposal,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await putuskanProposalService(prisma, request, reply),
   );

   fastify.put(
      "/:id_proposal_tugas_akhir",
      {
         config: milikProdi("proposal_tugas_akhir", "params"),
         schema: {
            tags: ["Perkuliahan"],
            params: id_proposal_tugas_akhir,
            body: ubahProposal,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_proposal_tugas_akhir",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_proposal_tugas_akhir,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_proposal_tugas_akhir",
      {
         config: milikProdi("proposal_tugas_akhir", "params"),
         schema: {
            tags: ["Perkuliahan"],
            params: id_proposal_tugas_akhir,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.post(
      "/bimbingan-proposal",
      {
         config: { aksesOperator: { milik: "proposal_tugas_akhir", ambilId: idProposalPembimbing } },
         schema: {
            tags: ["Perkuliahan"],
            body: payloadBimbinganProposal,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createBimbinganProposalService(prisma, request, reply),
   );

   fastify.get(
      "/bimbingan-proposal",
      {
         config: milikProdi("proposal_tugas_akhir", "query"),
         schema: {
            tags: ["Perkuliahan"],
            querystring: id_proposal_tugas_akhir,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getBimbinganProposalService(prisma, request, reply),
   );

   fastify.get(
      "/syarat-ujian",
      {
         config: { aksesOperator: "prodi" },
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_program_studi, id_jenis_aktivitas_mahasiswa],
            },
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getSyaratUjianService(prisma, request, reply),
   );
};
