import type { FastifyPluginAsync } from "fastify";
import { galat } from "../../common/schema";
import { DataTidakLengkap } from "./aturan";
import { badanPencarian, responsGagal, responsPencarian } from "./schema";
import { cariMahasiswaService } from "./service";

export const pencarianController: FastifyPluginAsync = async (fastify) => {
   // POST walau hanya membaca: NIM di badan tidak ikut tercatat di log akses proxy.
   fastify.post(
      "/cari",
      {
         config: { izin: "mahasiswa_rinci" },
         schema: {
            tags: ["Mahasiswa"],
            summary: "Cari satu mahasiswa untuk keperluan surat; mahasiswa null bila NIM tidak dikenal",
            body: badanPencarian,
            response: { 200: responsPencarian, 503: responsGagal },
         },
      },
      async (request, reply) => {
         try {
            return await cariMahasiswaService(fastify.prisma, (request.body as { nim: string }).nim);
         } catch (error) {
            // Pesan galat lain tidak dicatat karena bisa memuat NIM.
            const { name, code } = error as Error & { code?: string };
            const alasan = error instanceof DataTidakLengkap ? error.message : undefined;
            request.log.error({ rute: request.routeOptions.url, nama: name, kode: code, alasan }, "Data mahasiswa tidak bisa dibaca");

            return reply.status(503).send(galat("Data mahasiswa tidak bisa dibaca"));
         }
      },
   );
};
