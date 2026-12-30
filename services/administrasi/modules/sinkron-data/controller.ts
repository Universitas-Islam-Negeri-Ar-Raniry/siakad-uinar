import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseLists, responseSubmitSuccess, responseSuccess } from "../../common/schema";
import { getDaftarPeriodeRepository } from "./kelas-kuliah.repository";
import { createSyncService } from "./service";
import {
   biodataState,
   daftarSinkronReferensi,
   kelasKuliahState,
   krsMahasiswaState,
   kurikulumMahasiswaState,
   kurikulumProdiState,
   mataKuliahKurikulumState,
   mataKuliahState,
   prodiLuarState,
   riwayatPendidikanState,
   sekolahState,
   statusSemesterState,
   universitasLuarState,
} from "./sync-state";

const daftarSinkron = [
   { path: "/sekolah", service: createSyncService(sekolahState, "sekolah") },
   { path: "/biodata-mahasiswa", service: createSyncService(biodataState, "biodata mahasiswa") },
   { path: "/riwayat-pendidikan", service: createSyncService(riwayatPendidikanState, "riwayat pendidikan") },
   { path: "/kurikulum-prodi", service: createSyncService(kurikulumProdiState, "kurikulum prodi") },
   { path: "/mata-kuliah", service: createSyncService(mataKuliahState, "mata kuliah") },
   { path: "/mata-kuliah-kurikulum", service: createSyncService(mataKuliahKurikulumState, "mata kuliah kurikulum") },
   { path: "/kurikulum-mahasiswa", service: createSyncService(kurikulumMahasiswaState, "kurikulum mahasiswa") },
   { path: "/status-semester", service: createSyncService(statusSemesterState, "status semester") },
   { path: "/universitas-luar", service: createSyncService(universitasLuarState, "universitas luar") },
   { path: "/prodi-luar", service: createSyncService(prodiLuarState, "prodi luar") },
   ...daftarSinkronReferensi.map(({ path, state, label }) => ({ path, service: createSyncService(state, label) })),
];

const daftarSinkronPeriode = [
   { path: "/kelas-kuliah", service: createSyncService(kelasKuliahState, "kelas kuliah") },
   { path: "/krs-mahasiswa", service: createSyncService(krsMahasiswaState, "KRS mahasiswa") },
];

const bodyPeriode = {
   type: "object",
   required: ["id_periode"],
   properties: { id_periode: { type: "string", pattern: String.raw`^\d{5}$` } },
};

const schemaStatus = { tags: ["Sinkron Data"], response: { 200: responseSuccess } };
const schemaAksi = { tags: ["Sinkron Data"], response: { 200: responseSubmitSuccess } };

export const sinkronDataController: FastifyPluginAsync = async (fastify) => {
   for (const { path, service } of daftarSinkron) {
      fastify.post(
         path,
         { schema: schemaAksi },
         async (request: FastifyRequest, reply: FastifyReply) => await service.start(request, reply),
      );
   }

   for (const { path, service } of daftarSinkronPeriode) {
      fastify.post<{ Body: { id_periode: string } }>(
         path,
         { schema: { ...schemaAksi, body: bodyPeriode } },
         async (request, reply) => await service.start(request, reply, request.body.id_periode),
      );

      fastify.get(
         `${path}/periode`,
         { schema: { tags: schemaStatus.tags, response: { 200: responseLists } } },
         async (_request: FastifyRequest, reply: FastifyReply) =>
            reply.send({ success: true, data: await getDaftarPeriodeRepository(fastify.prisma) }),
      );
   }

   for (const { path, service } of [...daftarSinkron, ...daftarSinkronPeriode]) {
      fastify.get(path, { schema: schemaStatus }, async (_request: FastifyRequest, reply: FastifyReply) => await service.getStatus(reply));

      fastify.post(
         `${path}/pause`,
         { schema: schemaAksi },
         async (_request: FastifyRequest, reply: FastifyReply) => await service.pause(reply),
      );

      fastify.post(
         `${path}/resume`,
         { schema: schemaAksi },
         async (_request: FastifyRequest, reply: FastifyReply) => await service.resume(reply),
      );

      fastify.post(
         `${path}/cancel`,
         { schema: schemaAksi },
         async (_request: FastifyRequest, reply: FastifyReply) => await service.cancel(reply),
      );
   }
};
