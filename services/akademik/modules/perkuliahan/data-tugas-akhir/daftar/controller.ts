import { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { paginationQuerySchema, responseDataTable, responseLists, responseSubmitSuccess, responseSuccess } from "../../../../common/schema";
import {
   bukaBerkasBimbinganService,
   bukaBerkasSyaratUjianService,
   createBimbinganService,
   createPembimbingService,
   createService,
   deleteBimbinganService,
   deletePembimbingService,
   getAllBimbinganService,
   getAllPembimbingService,
   getAllService,
   getDetailBimbinganService,
   getDetailPembimbingService,
   getDetailService,
   getLampiranUploadSyaratTugasAkhirService,
   getOptionsFormsBimbinganService,
   getOptionsFormsService,
   getOptionsFormsTahapService,
   getSyaratTugasAkhirService,
   updateBimbinganService,
   updateService,
   putuskanBimbinganService,
   updateLampiranSyaratUjianService,
   uploadFileLampiranBimbinganService,
   uploadFileLampiranSyaratUjianService,
   deleteService,
   getOptionsFormsJadwalUjianService,
   cariRuanganJadwalUjianService,
   createJadwalUjianService,
   getAllJadwalUjianService,
   deleteJadwalUjianService,
   getDetailJadwalUjianService,
   deletePengujiJadwalUjianService,
   updateJadwalUjianService,
   getNilaiAkhirService,
   submitNilaiAkhirService,
   getKRSNilaiAkhirService,
   getKRSNilaiAkhirFinalService,
} from "./service";
import {
   id_dosen_pembimbing_ta,
   id_dosen_penguji_ta,
   id_jadwal_ujian_ta,
   id_jenis_aktivitas_mahasiswa,
   id_konsultasi_bimbingan_ta,
   id_program_studi,
   id_riwayat_pendidikan,
   id_tahun_kurikulum,
   id_tugas_akhir,
   keyword,
   payloadBimbingan,
   payloadJadwalUjian,
   payloadKeputusanBimbingan,
   payloadLampiranSyaratUjian,
   payloadNilaiAkhir,
   payloadSubmitPembimbing,
   payloadTugasAkhir,
   payloadUbahBimbingan,
   queryBerkasSyaratUjian,
   queryOptionsFormsTahap,
} from "./schema";
import { milikProdi } from "../../../../middleware/akses-operator";

export const perkuliahanDataTugasAkhirDaftarController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         config: { aksesOperator: "disaring" },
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
      "/options-form",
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
      "/options-form-tahap",
      {
         schema: {
            tags: ["Perkuliahan"],
            querystring: queryOptionsFormsTahap,
            response: {
               200: responseLists,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getOptionsFormsTahapService(prisma, request, reply),
   );

   fastify.post(
      "",
      {
         schema: {
            tags: ["Perkuliahan"],
            body: payloadTugasAkhir,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_tugas_akhir",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_tugas_akhir,
            body: payloadTugasAkhir,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_tugas_akhir",
      {
         schema: {
            tags: ["Perkuliahan"],
            params: id_tugas_akhir,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_tugas_akhir",
      {
         config: milikProdi("tugas_akhir", "params"),
         schema: {
            tags: ["Perkuliahan"],
            params: id_tugas_akhir,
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
               config: milikProdi("tugas_akhir", "query"),
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: id_tugas_akhir,
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllPembimbingService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  body: payloadSubmitPembimbing,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createPembimbingService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_dosen_pembimbing_ta",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_dosen_pembimbing_ta,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deletePembimbingService(prisma, request, reply),
         );

         fastify.get(
            "/:id_dosen_pembimbing_ta",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_dosen_pembimbing_ta,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailPembimbingService(prisma, request, reply),
         );

         fastify.put(
            "/:id_dosen_pembimbing_ta",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_dosen_pembimbing_ta,
                  body: payloadSubmitPembimbing,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailPembimbingService(prisma, request, reply),
         );
      },
      { prefix: "/pembimbing" },
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               config: milikProdi("tugas_akhir", "query"),
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: id_tugas_akhir,
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllBimbinganService(prisma, request, reply),
         );

         fastify.get(
            "/options-forms",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: id_tugas_akhir,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getOptionsFormsBimbinganService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  body: payloadBimbingan,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createBimbinganService(prisma, request, reply),
         );

         fastify.post(
            "/upload-file-lampiran",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await uploadFileLampiranBimbinganService(prisma, request, reply),
         );

         fastify.get(
            "/berkas/:id_konsultasi_bimbingan_ta",
            {
               config: milikProdi("konsultasi_bimbingan_ta", "params"),
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_konsultasi_bimbingan_ta,
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await bukaBerkasBimbinganService(prisma, request, reply),
         );

         fastify.put(
            "/keputusan/:id_konsultasi_bimbingan_ta",
            {
               config: milikProdi("konsultasi_bimbingan_ta", "params"),
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_konsultasi_bimbingan_ta,
                  body: payloadKeputusanBimbingan,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await putuskanBimbinganService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_konsultasi_bimbingan_ta",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_konsultasi_bimbingan_ta,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deleteBimbinganService(prisma, request, reply),
         );

         fastify.get(
            "/:id_konsultasi_bimbingan_ta",
            {
               config: milikProdi("konsultasi_bimbingan_ta", "params"),
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_konsultasi_bimbingan_ta,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailBimbinganService(prisma, request, reply),
         );

         fastify.put(
            "/:id_konsultasi_bimbingan_ta",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_konsultasi_bimbingan_ta,
                  body: payloadUbahBimbingan,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updateBimbinganService(prisma, request, reply),
         );
      },
      { prefix: "/bimbingan" },
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "/syarat-tugas-akhir",
            {
               config: milikProdi("tugas_akhir", "query"),
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: id_tugas_akhir,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getSyaratTugasAkhirService(prisma, request, reply),
         );

         fastify.get(
            "/lampiran",
            {
               config: milikProdi("tugas_akhir", "query"),
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: {
                     allOf: [id_tugas_akhir],
                  },
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getLampiranUploadSyaratTugasAkhirService(prisma, request, reply),
         );

         fastify.post(
            "/upload-file-lampiran",
            {
               schema: {
                  tags: ["Perkuliahan"],
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await uploadFileLampiranSyaratUjianService(prisma, request, reply),
         );

         fastify.get(
            "/berkas",
            {
               config: milikProdi("tugas_akhir", "query"),
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: queryBerkasSyaratUjian,
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await bukaBerkasSyaratUjianService(prisma, request, reply),
         );

         fastify.put(
            "/lampiran",
            {
               config: milikProdi("tugas_akhir", "body"),
               schema: {
                  tags: ["Perkuliahan"],
                  body: payloadLampiranSyaratUjian,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updateLampiranSyaratUjianService(prisma, request, reply),
         );
      },
      { prefix: "/syarat-ujian" },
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
            async (request: FastifyRequest, reply: FastifyReply) => await getOptionsFormsJadwalUjianService(prisma, request, reply),
         );

         fastify.get(
            "/cari-ruangan",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: keyword,
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await cariRuanganJadwalUjianService(prisma, request, reply),
         );

         fastify.get(
            "",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: id_tugas_akhir,
                  response: {
                     200: responseLists,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllJadwalUjianService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  body: payloadJadwalUjian,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createJadwalUjianService(prisma, request, reply),
         );

         fastify.put(
            "/:id_jadwal_ujian_ta",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_jadwal_ujian_ta,
                  body: payloadJadwalUjian,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updateJadwalUjianService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_jadwal_ujian_ta",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_jadwal_ujian_ta,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deleteJadwalUjianService(prisma, request, reply),
         );

         fastify.get(
            "/:id_jadwal_ujian_ta",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_jadwal_ujian_ta,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailJadwalUjianService(prisma, request, reply),
         );

         fastify.delete(
            "/hapus-penguji/:id_dosen_penguji_ta",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  params: id_dosen_penguji_ta,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deletePengujiJadwalUjianService(prisma, request, reply),
         );
      },
      { prefix: "/jadwal-ujian" },
   );

   fastify.register(
      async (fastify) => {
         fastify.post(
            "",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  body: payloadNilaiAkhir,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await submitNilaiAkhirService(prisma, request, reply),
         );

         fastify.get(
            "",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: {
                     allOf: [id_tugas_akhir],
                  },
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getNilaiAkhirService(prisma, request, reply),
         );

         fastify.get(
            "/krs",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: {
                     allOf: [id_jenis_aktivitas_mahasiswa, id_riwayat_pendidikan, id_tahun_kurikulum, id_program_studi],
                  },
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getKRSNilaiAkhirService(prisma, request, reply),
         );

         fastify.get(
            "/nilai-final",
            {
               schema: {
                  tags: ["Perkuliahan"],
                  querystring: {
                     allOf: [id_jenis_aktivitas_mahasiswa, id_riwayat_pendidikan, id_tahun_kurikulum, id_program_studi],
                  },
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getKRSNilaiAkhirFinalService(prisma, request, reply),
         );
      },
      { prefix: "/nilai-akhir" },
   );
};
