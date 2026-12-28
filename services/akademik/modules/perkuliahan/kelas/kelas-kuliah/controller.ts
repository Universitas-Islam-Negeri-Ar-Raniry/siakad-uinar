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
   cariMatakuliahService,
   createService,
   deleteService,
   getAllService,
   getDetailJadwalPerkuliahanService,
   getDetailKelasService,
   getDetailOverviewService,
   getDetailService,
   getDosenPengajarService,
   getJadwalPerkuliahanService,
   getKesanPerkuliahanService,
   getKontrakKuliahService,
   getNilaiPerkuliahanService,
   getOptionsJadwalPerkuliahanService,
   getOptionsService,
   getPengajaranDosenService,
   getPesertaKelasService,
   getPresensiKelasService,
   submitKontrakKuliahService,
   submitNilaiPerkuliahanService,
   submitPresensiKelasService,
   updateJadwalPerkuliahanService,
   updateService,
} from "./service";
import {
   bodySchemaNilaiPerkuliahan,
   bodySchemaPresensiKelas,
   id_kelas_kuliah,
   id_matakuliah,
   id_periode,
   id_program_studi,
   id_tahun_kurikulum,
   IDPeriode,
   jadwalPerkuliahanSchema,
   kontrakKuliahSchema,
   NIPDosen,
   schemaBody,
} from "./schema";

export const perkuliahanKelasKelasKuliahController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [
                  paginationQuerySchema,
                  {
                     type: "object",
                     properties: {
                        search: { type: "string" },
                        id_program_studi: {
                           anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }],
                        },
                        id_periode: { type: "number" },
                     },
                  },
               ],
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
      "/overview/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailOverviewService(prisma, request, reply),
   );

   fastify.get(
      "/detail-kelas/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailKelasService(prisma, request, reply),
   );

   fastify.get(
      "/cari-matakuliah",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_program_studi, id_tahun_kurikulum],
            },
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await cariMatakuliahService(prisma, request, reply),
   );

   fastify.post(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: schemaBody,
            response: {
               200: responseSubmitSuccess,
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

   fastify.get(
      "/pengajaran-dosen",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [IDPeriode, NIPDosen],
            },
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getPengajaranDosenService(prisma, request, reply),
   );

   fastify.get(
      "/dosen-pengajar",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_kelas_kuliah],
            },
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDosenPengajarService(prisma, request, reply),
   );

   fastify.get(
      "/jadwal-perkuliahan",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_kelas_kuliah],
            },
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getJadwalPerkuliahanService(prisma, request, reply),
   );

   fastify.get(
      "/jadwal-perkuliahan/options",
      {
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsJadwalPerkuliahanService(prisma, request, reply),
   );

   fastify.get(
      "/jadwal-perkuliahan/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailJadwalPerkuliahanService(prisma, request, reply),
   );

   fastify.put(
      "/jadwal-perkuliahan/:id",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: paramsIDUuidSchema,
            body: jadwalPerkuliahanSchema,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateJadwalPerkuliahanService(prisma, request, reply),
   );

   fastify.get(
      "/kontrak-kuliah",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: id_kelas_kuliah,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getKontrakKuliahService(prisma, request, reply),
   );

   fastify.post(
      "/kontrak-kuliah",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: kontrakKuliahSchema,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await submitKontrakKuliahService(prisma, request, reply),
   );

   fastify.get(
      "/presensi-kelas",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: id_kelas_kuliah,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getPresensiKelasService(prisma, request, reply),
   );

   fastify.post(
      "/presensi-kelas",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: bodySchemaPresensiKelas,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await submitPresensiKelasService(prisma, request, reply),
   );

   fastify.get(
      "/kesan-perkuliahan",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: id_kelas_kuliah,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getKesanPerkuliahanService(prisma, request, reply),
   );

   fastify.get(
      "/nilai-perkuliahan",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_kelas_kuliah, id_periode, id_program_studi, id_tahun_kurikulum, id_matakuliah],
            },
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getNilaiPerkuliahanService(prisma, request, reply),
   );

   fastify.post(
      "/nilai-perkuliahan",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: bodySchemaNilaiPerkuliahan,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await submitNilaiPerkuliahanService(prisma, request, reply),
   );

   fastify.get(
      "/peserta-kelas",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_kelas_kuliah],
            },
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getPesertaKelasService(prisma, request, reply),
   );
};
