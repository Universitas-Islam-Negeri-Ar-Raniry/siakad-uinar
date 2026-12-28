import {
   batalkanDaftarUlangService,
   eksporDaftarUlangService,
   getDaftarUlangService,
   getJawabanDaftarUlangService,
   schemaDaftarUlang,
   tandaiLunasService,
} from "./daftar-ulang";
import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import {
   getPesertaNasionalService,
   hapusPesertaNasionalService,
   imporPesertaNasionalService,
   schemaPesertaNasional,
   templatPesertaNasionalService,
} from "./peserta-nasional";
import { eksporKelulusanService, getKelulusanService, schemaKelulusan, tetapkanKelulusanService } from "./kelulusan";
import { responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../common/schema";
import {
   id_jenis_program_periode_pendaftaran,
   id_periode_pendaftaran,
   id_program_studi_pendaftaran,
   id_seleksi_pendaftaran,
   id_komposisi_seleksi_pendaftaran,
   id_syarat_pendaftaran,
   payloadSyaratPendaftaran,
   payloadSyaratPendaftaranBulk,
   querySyaratPendaftaran,
   id_kuesioner_pendaftaran,
   payloadKuesionerPendaftaran,
   payloadKuesionerPendaftaranBulk,
   queryKuesionerPendaftaran,
   payloadKomposisiSeleksiPendaftaranKelompok,
   payloadKomposisiSeleksiPendaftaranBulk,
   queryKomposisiSeleksiPendaftaran,
   payloadProgramStudiPendaftaran,
   payloadProgramStudiPendaftaranBulk,
   payloadSeleksiPendaftaran,
   payloadSeleksiPendaftaranBulk,
   payloadJadwalSeleksiPendaftaran,
   payloadJadwalSeleksiPendaftaranBulk,
   id_jadwal_seleksi_pendaftaran,
   queryJadwalSeleksiPendaftaran,
   querySeleksiPendaftaran,
   queryProgramStudiPendaftaran,
   id_tarif_formulir,
   payloadJenisProgramPeriodePendaftaran,
   payloadJenisProgramPeriodePendaftaranBulk,
   payloadTarifFormulir,
   payloadTarifFormulirBulk,
   payloadPeriodePendaftaran,
   queryJenisProgramPeriodePendaftaran,
   queryPeriodePendaftaran,
   queryTarifFormulir,
} from "./schema";
import {
   createJenisProgramService,
   createProgramStudiPendaftaranService,
   createSeleksiPendaftaranService,
   createJadwalSeleksiPendaftaranService,
   deleteJadwalSeleksiPendaftaranService,
   getAllJadwalSeleksiPendaftaranService,
   getDetailJadwalSeleksiPendaftaranService,
   updateJadwalSeleksiPendaftaranService,
   createKomposisiSeleksiPendaftaranService,
   createSyaratPendaftaranService,
   deleteSyaratPendaftaranService,
   getAllSyaratPendaftaranService,
   getDetailSyaratPendaftaranService,
   updateSyaratPendaftaranService,
   createKuesionerPendaftaranService,
   deleteKuesionerPendaftaranService,
   getAllKuesionerPendaftaranService,
   getDetailKuesionerPendaftaranService,
   updateKuesionerPendaftaranService,
   deleteKomposisiSeleksiPendaftaranService,
   getAllKomposisiSeleksiPendaftaranService,
   getDetailKomposisiSeleksiPendaftaranService,
   updateKomposisiSeleksiPendaftaranService,
   deleteSeleksiPendaftaranService,
   getAllSeleksiPendaftaranService,
   getDetailSeleksiPendaftaranService,
   updateSeleksiPendaftaranService,
   deleteProgramStudiPendaftaranService,
   getAllProgramStudiPendaftaranService,
   getDetailProgramStudiPendaftaranService,
   updateProgramStudiPendaftaranService,
   createTarifFormulirService,
   deleteTarifFormulirService,
   getAllTarifFormulirService,
   getDetailTarifFormulirService,
   updateTarifFormulirService,
   createService,
   deleteJenisProgramService,
   deleteService,
   getAllJenisProgramService,
   getAllService,
   getDetailJenisProgramService,
   getDetailService,
   getFormOptionsService,
   updateJenisProgramService,
   updateService,
} from "./service";

export const pengaturanPeriodePendaftaranController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "",
      {
         schema: {
            tags: ["Pengaturan"],
            querystring: queryPeriodePendaftaran,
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
            tags: ["Pengaturan"],
            body: payloadPeriodePendaftaran,
            response: {
               200: {
                  ...responseSubmitSuccess,
                  properties: {
                     ...responseSubmitSuccess.properties,
                     data: { type: "object", properties: { id: { type: "string" } } },
                  },
               },
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
   );

   fastify.put(
      "/:id_periode_pendaftaran",
      {
         schema: {
            tags: ["Pengaturan"],
            params: id_periode_pendaftaran,
            body: payloadPeriodePendaftaran,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
   );

   fastify.delete(
      "/:id_periode_pendaftaran",
      {
         schema: {
            tags: ["Pengaturan"],
            params: id_periode_pendaftaran,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   fastify.get(
      "/:id_periode_pendaftaran",
      {
         schema: {
            tags: ["Pengaturan"],
            params: id_periode_pendaftaran,
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getDetailService(prisma, request, reply),
   );

   fastify.get(
      "/form-options",
      {
         schema: {
            tags: ["Pengaturan"],
            response: {
               200: responseSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await getFormOptionsService(prisma, request, reply),
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               schema: {
                  tags: ["Pengaturan"],
                  querystring: queryJenisProgramPeriodePendaftaran,
                  response: {
                     200: responseDataTable,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllJenisProgramService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Pengaturan"],
                  body: payloadJenisProgramPeriodePendaftaranBulk,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createJenisProgramService(prisma, request, reply),
         );

         fastify.put(
            "/:id_jenis_program_periode_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_jenis_program_periode_pendaftaran,
                  body: payloadJenisProgramPeriodePendaftaran,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updateJenisProgramService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_jenis_program_periode_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_jenis_program_periode_pendaftaran,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deleteJenisProgramService(prisma, request, reply),
         );

         fastify.get(
            "/:id_jenis_program_periode_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_jenis_program_periode_pendaftaran,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailJenisProgramService(prisma, request, reply),
         );
      },
      { prefix: "/jenis-program" },
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               schema: {
                  tags: ["Pengaturan"],
                  querystring: queryTarifFormulir,
                  response: {
                     200: responseDataTable,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllTarifFormulirService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Pengaturan"],
                  body: payloadTarifFormulirBulk,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createTarifFormulirService(prisma, request, reply),
         );

         fastify.put(
            "/:id_tarif_formulir",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_tarif_formulir,
                  body: payloadTarifFormulir,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updateTarifFormulirService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_tarif_formulir",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_tarif_formulir,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deleteTarifFormulirService(prisma, request, reply),
         );

         fastify.get(
            "/:id_tarif_formulir",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_tarif_formulir,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailTarifFormulirService(prisma, request, reply),
         );
      },
      { prefix: "/tarif-formulir" },
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               schema: {
                  tags: ["Pengaturan"],
                  querystring: queryProgramStudiPendaftaran,
                  response: {
                     200: responseDataTable,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllProgramStudiPendaftaranService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Pengaturan"],
                  body: payloadProgramStudiPendaftaranBulk,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createProgramStudiPendaftaranService(prisma, request, reply),
         );

         fastify.put(
            "/:id_program_studi_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_program_studi_pendaftaran,
                  body: payloadProgramStudiPendaftaran,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updateProgramStudiPendaftaranService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_program_studi_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_program_studi_pendaftaran,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deleteProgramStudiPendaftaranService(prisma, request, reply),
         );

         fastify.get(
            "/:id_program_studi_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_program_studi_pendaftaran,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailProgramStudiPendaftaranService(prisma, request, reply),
         );
      },
      { prefix: "/program-studi" },
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               schema: {
                  tags: ["Pengaturan"],
                  querystring: querySeleksiPendaftaran,
                  response: {
                     200: responseDataTable,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllSeleksiPendaftaranService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Pengaturan"],
                  body: payloadSeleksiPendaftaranBulk,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createSeleksiPendaftaranService(prisma, request, reply),
         );

         fastify.put(
            "/:id_seleksi_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_seleksi_pendaftaran,
                  body: payloadSeleksiPendaftaran,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updateSeleksiPendaftaranService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_seleksi_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_seleksi_pendaftaran,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deleteSeleksiPendaftaranService(prisma, request, reply),
         );

         fastify.get(
            "/:id_seleksi_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_seleksi_pendaftaran,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailSeleksiPendaftaranService(prisma, request, reply),
         );
      },
      { prefix: "/seleksi-pendaftaran" },
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               schema: {
                  tags: ["Pengaturan"],
                  querystring: queryJadwalSeleksiPendaftaran,
                  response: {
                     200: responseDataTable,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllJadwalSeleksiPendaftaranService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Pengaturan"],
                  body: payloadJadwalSeleksiPendaftaranBulk,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createJadwalSeleksiPendaftaranService(prisma, request, reply),
         );

         fastify.put(
            "/:id_jadwal_seleksi_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_jadwal_seleksi_pendaftaran,
                  body: payloadJadwalSeleksiPendaftaran,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updateJadwalSeleksiPendaftaranService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_jadwal_seleksi_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_jadwal_seleksi_pendaftaran,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deleteJadwalSeleksiPendaftaranService(prisma, request, reply),
         );

         fastify.get(
            "/:id_jadwal_seleksi_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_jadwal_seleksi_pendaftaran,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailJadwalSeleksiPendaftaranService(prisma, request, reply),
         );
      },
      { prefix: "/jadwal-seleksi" },
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               schema: {
                  tags: ["Pengaturan"],
                  querystring: queryKomposisiSeleksiPendaftaran,
                  response: {
                     200: responseDataTable,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllKomposisiSeleksiPendaftaranService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Pengaturan"],
                  body: payloadKomposisiSeleksiPendaftaranBulk,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createKomposisiSeleksiPendaftaranService(prisma, request, reply),
         );

         fastify.put(
            "/:id_komposisi_seleksi_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_komposisi_seleksi_pendaftaran,
                  body: payloadKomposisiSeleksiPendaftaranKelompok,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updateKomposisiSeleksiPendaftaranService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_komposisi_seleksi_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_komposisi_seleksi_pendaftaran,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deleteKomposisiSeleksiPendaftaranService(prisma, request, reply),
         );

         fastify.get(
            "/:id_komposisi_seleksi_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_komposisi_seleksi_pendaftaran,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) =>
               await getDetailKomposisiSeleksiPendaftaranService(prisma, request, reply),
         );
      },
      { prefix: "/komposisi-seleksi" },
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               schema: {
                  tags: ["Pengaturan"],
                  querystring: querySyaratPendaftaran,
                  response: {
                     200: responseDataTable,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllSyaratPendaftaranService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Pengaturan"],
                  body: payloadSyaratPendaftaranBulk,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createSyaratPendaftaranService(prisma, request, reply),
         );

         fastify.put(
            "/:id_syarat_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_syarat_pendaftaran,
                  body: payloadSyaratPendaftaran,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updateSyaratPendaftaranService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_syarat_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_syarat_pendaftaran,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deleteSyaratPendaftaranService(prisma, request, reply),
         );

         fastify.get(
            "/:id_syarat_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_syarat_pendaftaran,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailSyaratPendaftaranService(prisma, request, reply),
         );
      },
      { prefix: "/syarat-pendaftaran" },
   );

   fastify.register(
      async (fastify) => {
         fastify.get(
            "",
            {
               schema: {
                  tags: ["Pengaturan"],
                  querystring: queryKuesionerPendaftaran,
                  response: {
                     200: responseDataTable,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getAllKuesionerPendaftaranService(prisma, request, reply),
         );

         fastify.post(
            "",
            {
               schema: {
                  tags: ["Pengaturan"],
                  body: payloadKuesionerPendaftaranBulk,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await createKuesionerPendaftaranService(prisma, request, reply),
         );

         fastify.put(
            "/:id_kuesioner_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_kuesioner_pendaftaran,
                  body: payloadKuesionerPendaftaran,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await updateKuesionerPendaftaranService(prisma, request, reply),
         );

         fastify.delete(
            "/:id_kuesioner_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_kuesioner_pendaftaran,
                  response: {
                     200: responseSubmitSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await deleteKuesionerPendaftaranService(prisma, request, reply),
         );

         fastify.get(
            "/:id_kuesioner_pendaftaran",
            {
               schema: {
                  tags: ["Pengaturan"],
                  params: id_kuesioner_pendaftaran,
                  response: {
                     200: responseSuccess,
                  },
               },
            },
            async (request: FastifyRequest, reply: FastifyReply) => await getDetailKuesionerPendaftaranService(prisma, request, reply),
         );
      },
      { prefix: "/kuesioner" },
   );

   // Penetapan kelulusan per jenis program periode.
   const tags = ["Pengaturan"];
   const K = "/kelulusan/:id_jenis_program_periode_pendaftaran";
   fastify.get(K, { schema: { tags, ...schemaKelulusan.jenisProgram } }, async (request, reply) => await getKelulusanService(prisma, request, reply));
   fastify.put(K, { schema: { tags, ...schemaKelulusan.tetapkan } }, async (request, reply) => await tetapkanKelulusanService(prisma, request, reply));
   fastify.get(`${K}/ekspor`, { schema: { tags, ...schemaKelulusan.jenisProgram } }, async (request, reply) => await eksporKelulusanService(prisma, request, reply));

   // Daftar ulang & NIM per jenis program periode.
   const D = "/daftar-ulang/:id_jenis_program_periode_pendaftaran";
   const sd = schemaDaftarUlang;
   fastify.get(D, { schema: { tags, ...sd.jenisProgram } }, async (request, reply) => await getDaftarUlangService(prisma, request, reply));
   fastify.put(`${D}/lunas`, { schema: { tags, ...sd.lunas } }, async (request, reply) => await tandaiLunasService(prisma, request, reply));
   fastify.get(`${D}/ekspor`, { schema: { tags, ...sd.jenisProgram } }, async (request, reply) => await eksporDaftarUlangService(prisma, request, reply));
   fastify.get(`${D}/jawaban/:id_pendaftar`, { schema: { tags, ...sd.pendaftar } }, async (request, reply) => await getJawabanDaftarUlangService(prisma, request, reply));
   fastify.delete(`${D}/:id_pendaftar`, { schema: { tags, ...sd.pendaftar } }, async (request, reply) => await batalkanDaftarUlangService(prisma, request, reply));

   // Impor peserta lulus seleksi nasional (periode khusus klaim).
   const J = "/peserta-nasional/:id_jenis_program_periode_pendaftaran";
   const sp = schemaPesertaNasional;
   fastify.get(`${J}/templat`, { schema: { tags, ...sp.jenisProgram } }, async (request, reply) => await templatPesertaNasionalService(prisma, request, reply));
   fastify.post(`${J}/impor`, { schema: { tags, ...sp.impor } }, async (request, reply) => await imporPesertaNasionalService(prisma, request, reply));
   fastify.get(J, { schema: { tags, ...sp.daftar } }, async (request, reply) => await getPesertaNasionalService(prisma, request, reply));
   fastify.delete(`${J}/:id`, { schema: { tags, ...sp.hapus } }, async (request, reply) => await hapusPesertaNasionalService(prisma, request, reply));
};
