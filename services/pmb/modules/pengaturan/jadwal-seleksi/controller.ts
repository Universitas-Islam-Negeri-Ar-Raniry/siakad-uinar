import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseDataTable, responseSubmitSuccess, responseSuccess } from "../../../common/schema";
import { id_jadwal_seleksi_pendaftaran, payloadJadwalSeleksiPendaftaran } from "../periode-pendaftaran/schema";
import { queryJadwalSeleksiPendaftaran } from "../seleksi-pendaftaran/schema";
import { createService, deleteService, getAllService, getByIdService, getFormOptionsService, updateService } from "./service";
import {
   bagiPesertaService,
   getPesertaRuangService,
   getRuangService,
   hapusRuangService,
   keluarkanPesertaService,
   pindahPesertaService,
   tambahRuangService,
   urutRuangService,
   daftarHadirService,
   schemaRuang,
} from "./ruang";
import { getNilaiService, imporNilaiService, schemaNilai, simpanNilaiService, templatNilaiService } from "./nilai";

export const pengaturanJadwalSeleksiController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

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
      async (request: FastifyRequest, reply: FastifyReply) => await getAllService(prisma, request, reply),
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
      async (request: FastifyRequest, reply: FastifyReply) => await getByIdService(prisma, request, reply),
   );

   fastify.post(
      "",
      {
         schema: {
            tags: ["Pengaturan"],
            body: payloadJadwalSeleksiPendaftaran,
            response: {
               200: responseSubmitSuccess,
            },
         },
      },
      async (request: FastifyRequest, reply: FastifyReply) => await createService(prisma, request, reply),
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
      async (request: FastifyRequest, reply: FastifyReply) => await updateService(prisma, request, reply),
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
      async (request: FastifyRequest, reply: FastifyReply) => await deleteService(prisma, request, reply),
   );

   // Ruang & peserta per jadwal (halaman Ruang & Peserta).
   const tags = ["Pengaturan"];
   const R = "/:id_jadwal_seleksi_pendaftaran";
   const handle =
      (service: (p: typeof prisma, request: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
      async (request: FastifyRequest, reply: FastifyReply) =>
         await service(prisma, request, reply);

   fastify.get(`${R}/ruang`, { schema: { tags, ...schemaRuang.jadwal } }, handle(getRuangService));
   fastify.post(`${R}/ruang`, { schema: { tags, ...schemaRuang.tambahRuang } }, handle(tambahRuangService));
   fastify.put(`${R}/ruang/urutan`, { schema: { tags, ...schemaRuang.urutan } }, handle(urutRuangService));
   fastify.delete(`${R}/ruang/:id_ruang_jadwal_seleksi`, { schema: { tags, ...schemaRuang.ruang } }, handle(hapusRuangService));
   fastify.get(`${R}/ruang/:id_ruang_jadwal_seleksi/peserta`, { schema: { tags, ...schemaRuang.ruang } }, handle(getPesertaRuangService));
   fastify.get(`${R}/ruang/:id_ruang_jadwal_seleksi/daftar-hadir`, { schema: { tags, ...schemaRuang.ruang } }, handle(daftarHadirService));
   fastify.post(`${R}/bagi-peserta`, { schema: { tags, ...schemaRuang.jadwal } }, handle(bagiPesertaService));
   fastify.put(`${R}/peserta/:id_pendaftar`, { schema: { tags, ...schemaRuang.pindah } }, handle(pindahPesertaService));
   fastify.delete(`${R}/peserta/:id_pendaftar`, { schema: { tags, ...schemaRuang.peserta } }, handle(keluarkanPesertaService));

   // Nilai per jadwal (halaman Nilai).
   fastify.get(`${R}/nilai`, { schema: { tags, ...schemaNilai.jadwal } }, handle(getNilaiService));
   fastify.put(`${R}/nilai`, { schema: { tags, ...schemaNilai.simpan } }, handle(simpanNilaiService));
   fastify.get(`${R}/nilai/templat`, { schema: { tags, ...schemaNilai.jadwal } }, handle(templatNilaiService));
   fastify.post(`${R}/nilai/impor`, { schema: { tags, ...schemaNilai.jadwal } }, handle(imporNilaiService));
};
