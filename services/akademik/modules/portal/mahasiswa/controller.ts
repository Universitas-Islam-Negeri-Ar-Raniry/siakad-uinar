import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import {
   paginationQuerySchema,
   paramsIDUuidSchema,
   responseDataTable,
   responseLists,
   responseSubmitSuccess,
   responseSuccess,
} from "../../../common/schema";
import {
   cariKecamatanService,
   createService,
   createStatusSemesterService,
   deleteKRSDetailService,
   deleteStatusSemesterService,
   deleteSuntigKRSService,
   getAllService,
   getCariMahasiswaService,
   getConfigAddMatakuliahSuntigKRSService,
   getDaftarMatakuliahKonversiService,
   getDaftarPengisianKRSService,
   getDaftarStatusSemesterMahasiswaService,
   getDaftarSuntingKRSService,
   getDetailService,
   getDetailStatusSemesterService,
   getFeederMahasiswaService,
   getFinalisasiMKService,
   getKartuHasilStudiService,
   getKartuRencanaStudiService,
   getKemajuanBelajarService,
   getKurikulumMahasiswaService,
   getNilaiKuliahService,
   getBerhentiStudiService,
   getMkMengulangService,
   getWisudaService,
   getOptionsService,
   getOptionsSidebarFilterService,
   getOptionsStatusSemesterService,
   getPengisianKRSDaftarKRSTersimpanService,
   getStatusSemesterService,
   getTranskripOBEService,
   getTranskripService,
   hitungUlangService,
   submitAjukanKRSService,
   submitFinalisasiMKService,
   submitPengisianKRSService,
   submitSuntigKRSService,
   updateService,
   updateStatusSemesterService,
} from "./service";
import {
   id_krs,
   id_krs_detail,
   id_program_studi,
   id_riwayat_pendidikan,
   id_semester,
   id_sistem_kuliah,
   id_status_semster,
   id_tahun_kurikulum,
   payloadFinalisasiMK,
   payloadSuntingKRS,
   schemaBody,
   schemaBodyPengisianKRS,
   schemaBodyStatusSemester,
} from "./schema";
import { milikProdi } from "../../../middleware/akses-operator";

export const portalMahasiswaController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         config: { aksesOperator: "disaring" },
         schema: {
            tags: ["Portal"],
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
                        angkatan: {
                           type: "string",
                           pattern: "^$|^\\d+(,\\d+)*$",
                        },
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
            tags: ["Portal"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsService(prisma, request, reply),
   );

   fastify.get(
      "/:id_riwayat_pendidikan",
      {
         config: milikProdi("riwayat_pendidikan", "params"),
         schema: {
            tags: ["Portal"],
            params: id_riwayat_pendidikan,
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
            tags: ["Portal"],
            body: schemaBody,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_riwayat_pendidikan",
      {
         schema: {
            tags: ["Portal"],
            params: id_riwayat_pendidikan,
            body: schemaBody,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.get(
      "/cari-kecamatan",
      {
         schema: {
            tags: ["Portal"],
            querystring: {
               type: "object",
               required: ["query"],
               properties: {
                  query: { type: "string", minLength: 3 },
               },
            },
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await cariKecamatanService(prisma, request, reply),
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               config: milikProdi("riwayat_pendidikan", "query"),
               schema: {
                  tags: ["Portal"],
                  querystring: id_riwayat_pendidikan,
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getStatusSemesterService(prisma, request, reply),
         );

         fastify.get(
            "/:id_status_semster",
            {
               schema: {
                  tags: ["Portal"],
                  params: id_status_semster,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailStatusSemesterService(prisma, request, reply),
         );

         fastify.get(
            "/options",
            {
               schema: {
                  tags: ["Portal"],
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getOptionsStatusSemesterService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Portal"],
                  body: schemaBodyStatusSemester,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createStatusSemesterService(prisma, request, reply),
         );

         fastify.delete(
            "/:id",
            {
               schema: {
                  tags: ["Portal"],
                  params: paramsIDUuidSchema,
                  querystring: id_riwayat_pendidikan,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deleteStatusSemesterService(prisma, request, reply),
         );

         fastify.put(
            "/:id_status_semster",
            {
               schema: {
                  tags: ["Portal"],
                  params: id_status_semster,
                  body: schemaBodyStatusSemester,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updateStatusSemesterService(prisma, request, reply),
         );
      },
      { prefix: "/status-semester" },
   );

   fastify.get(
      "/kurikulum-mahasiswa",
      {
         config: milikProdi("riwayat_pendidikan", "query"),
         schema: {
            tags: ["Portal"],
            querystring: {
               allOf: [id_program_studi, id_tahun_kurikulum, id_riwayat_pendidikan],
            },
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getKurikulumMahasiswaService(prisma, request, reply),
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "/daftar-kelas",
            {
               config: milikProdi("riwayat_pendidikan", "query"),
               schema: {
                  tags: ["Portal"],
                  querystring: {
                     allOf: [id_riwayat_pendidikan, id_program_studi, id_tahun_kurikulum, id_sistem_kuliah],
                  },
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDaftarPengisianKRSService(prisma, request, reply),
         );

         fastify.get(
            "/krs-tersimpan",
            {
               config: milikProdi("riwayat_pendidikan", "query"),
               schema: {
                  tags: ["Portal"],
                  querystring: id_riwayat_pendidikan,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getPengisianKRSDaftarKRSTersimpanService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               config: milikProdi("riwayat_pendidikan", "body"),
               schema: {
                  tags: ["Portal"],
                  body: schemaBodyPengisianKRS,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await submitPengisianKRSService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_krs_detail",
            {
               config: milikProdi("krs_detail", "params"),
               schema: {
                  tags: ["Portal"],
                  params: id_krs_detail,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deleteKRSDetailService(prisma, request, reply),
         );
      },
      {
         prefix: "/pengisian-kartu-rencana-studi",
      },
   );

   fastify.put(
      "/pengisian-krs/:id_krs",
      {
         config: milikProdi("krs", "params"),
         schema: {
            tags: ["Portal"],
            params: id_krs,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await submitAjukanKRSService(prisma, request, reply),
   );

   fastify.get(
      "/kartu-rencana-studi",
      {
         config: milikProdi("riwayat_pendidikan", "query"),
         schema: {
            tags: ["Portal"],
            querystring: id_riwayat_pendidikan,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getKartuRencanaStudiService(prisma, request, reply),
   );

   fastify.get(
      "/feeder/mahasiswa",
      {
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFeederMahasiswaService(prisma, request, reply),
   );

   fastify.get(
      "/options-sidebar-filter",
      {
         config: { aksesOperator: "disaring" },
         schema: {
            tags: ["Perkuliahan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsSidebarFilterService(prisma, request, reply),
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               config: milikProdi("riwayat_pendidikan", "query"),
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: {
                     allOf: [id_riwayat_pendidikan, id_program_studi, id_tahun_kurikulum],
                  },
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getKemajuanBelajarService(prisma, request, reply),
         );
      },
      { prefix: "/kemajuan-belajar" },
   );

   fastify.get(
      "/kartu-hasil-studi",
      {
         config: milikProdi("riwayat_pendidikan", "query"),
         schema: {
            tags: ["Perkuliahan"],
            querystring: id_riwayat_pendidikan,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getKartuHasilStudiService(prisma, request, reply),
   );

   fastify.get(
      "/transkrip",
      {
         config: milikProdi("riwayat_pendidikan", "query"),
         schema: {
            tags: ["Perkuliahan"],
            querystring: id_riwayat_pendidikan,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getTranskripService(prisma, request, reply),
   );

   fastify.get(
      "/transkrip-obe",
      {
         config: milikProdi("riwayat_pendidikan", "query"),
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_program_studi, id_tahun_kurikulum, id_riwayat_pendidikan],
            },
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getTranskripOBEService(prisma, request, reply),
   );

   fastify.get(
      "/nilai-kuliah",
      {
         config: milikProdi("riwayat_pendidikan", "query"),
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_riwayat_pendidikan, id_program_studi],
            },
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getNilaiKuliahService(prisma, request, reply),
   );

   fastify.get(
      "/finalisasi-mk",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               allOf: [id_riwayat_pendidikan, id_program_studi, id_tahun_kurikulum],
            },
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFinalisasiMKService(prisma, request, reply),
   );

   fastify.post(
      "/finalisasi-mk",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: payloadFinalisasiMK,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await submitFinalisasiMKService(prisma, request, reply),
   );

   fastify.get(
      "/nilai-konversi",
      {
         config: milikProdi("riwayat_pendidikan", "query"),
         schema: {
            tags: ["Perkuliahan"],
            querystring: id_riwayat_pendidikan,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDaftarMatakuliahKonversiService(prisma, request, reply),
   );

   fastify.get(
      "/mk-mengulang",
      {
         config: milikProdi("riwayat_pendidikan", "query"),
         schema: {
            tags: ["Portal"],
            querystring: id_riwayat_pendidikan,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getMkMengulangService(prisma, request, reply),
   );

   fastify.get(
      "/berhenti-studi",
      {
         config: milikProdi("riwayat_pendidikan", "query"),
         schema: {
            tags: ["Portal"],
            querystring: id_riwayat_pendidikan,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getBerhentiStudiService(prisma, request, reply),
   );

   fastify.get(
      "/wisuda",
      {
         config: milikProdi("riwayat_pendidikan", "query"),
         schema: {
            tags: ["Portal"],
            querystring: id_riwayat_pendidikan,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getWisudaService(prisma, request, reply),
   );

   fastify.put(
      "/hitung-ulang/:id_riwayat_pendidikan",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_riwayat_pendidikan,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await hitungUlangService(prisma, request, reply),
   );

   fastify.get(
      "/cari-mahasiswa",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: {
               type: "object",
               required: ["keyword"],
               properties: {
                  keyword: { type: "string", minLength: 1 },
               },
               additionalProperties: false,
            },
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getCariMahasiswaService(prisma, request, reply),
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "/status-semester",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: id_riwayat_pendidikan,
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDaftarStatusSemesterMahasiswaService(prisma, request, reply),
         );

         fastify.get(
            "/",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: {
                     allOf: [id_riwayat_pendidikan, id_semester],
                  },
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDaftarSuntingKRSService(prisma, request, reply),
         );

         fastify.get(
            "/init-config-sunting-krs",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: {
                     allOf: [id_riwayat_pendidikan, id_semester],
                  },
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getConfigAddMatakuliahSuntigKRSService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  body: payloadSuntingKRS,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await submitSuntigKRSService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_krs_detail",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_krs_detail,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deleteSuntigKRSService(prisma, request, reply),
         );
      },
      {
         prefix: "/sunting-krs",
      },
   );
};
