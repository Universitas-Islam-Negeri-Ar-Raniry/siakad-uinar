import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { responseSubmitSuccess, responseSuccess } from "../../common/schema";
import { createSyncService } from "./service";
import {
   biodataState,
   daftarSinkronReferensi,
   jadwalKuliahState,
   kelasKuliahState,
   kelulusanState,
   krsMahasiswaState,
   kurikulumMahasiswaState,
   kurikulumProdiState,
   mataKuliahKurikulumState,
   mataKuliahState,
   nilaiMahasiswaState,
   prodiLuarState,
   riwayatPendidikanState,
   sekolahState,
   statusSemesterState,
   tugasAkhirState,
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
   { path: "/kelas-kuliah", service: createSyncService(kelasKuliahState, "kelas kuliah") },
   { path: "/jadwal-kuliah", service: createSyncService(jadwalKuliahState, "jadwal kuliah") },
   { path: "/krs-mahasiswa", service: createSyncService(krsMahasiswaState, "KRS mahasiswa") },
   { path: "/nilai-mahasiswa", service: createSyncService(nilaiMahasiswaState, "nilai mahasiswa") },
   { path: "/status-semester", service: createSyncService(statusSemesterState, "status semester") },
   { path: "/tugas-akhir", service: createSyncService(tugasAkhirState, "tugas akhir") },
   { path: "/kelulusan", service: createSyncService(kelulusanState, "kelulusan") },
   { path: "/universitas-luar", service: createSyncService(universitasLuarState, "universitas luar") },
   { path: "/prodi-luar", service: createSyncService(prodiLuarState, "prodi luar") },
   ...daftarSinkronReferensi.map(({ path, state, label }) => ({ path, service: createSyncService(state, label) })),
];

const schemaStatus = { tags: ["Sinkron Data"], response: { 200: responseSuccess } };
const schemaAksi = { tags: ["Sinkron Data"], response: { 200: responseSubmitSuccess } };

export const sinkronDataController: FastifyPluginAsync = async (fastify) => {
   // Halaman Sinkron Data membaca semua status lewat satu permintaan supaya tidak melewati batas rate limit.
   fastify.get("/", { schema: schemaStatus }, async (_request: FastifyRequest, reply: FastifyReply) => {
      const status = await Promise.all(daftarSinkron.map(async ({ path, service }) => [path, await service.readStatus()] as const));

      return reply.send({ success: true, data: Object.fromEntries(status) });
   });

   for (const { path, service } of daftarSinkron) {
      fastify.post(
         path,
         { schema: schemaAksi },
         async (request: FastifyRequest, reply: FastifyReply) => await service.start(request, reply),
      );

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
