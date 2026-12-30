import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { pasangPemeriksaanAwal } from "../../../../../prisma/keycloak-auth";
import { getBerkasService, hapusBerkasService, simpanBerkasService, unduhBerkasService } from "./berkas";
import { buktiDaftarUlangService, getKuesionerDaftarUlangService, konfirmasiDaftarUlangService, payloadKonfirmasiDaftarUlang } from "./daftar-ulang";
import { requireAkunPendaftar } from "./guard";
import { klaimNasionalService, periksaKlaimService, rateLimitKlaim } from "./klaim-nasional";
import { getFotoPortalService, simpanFotoPortalService } from "./berkas";
import {
   id_all_pt,
   id_pendaftar,
   id_pilihan,
   id_syarat,
   payloadBiodata,
   payloadCreatePendaftaran,
   payloadKlaim,
   payloadPeriksaKlaim,
   payloadKeluarga,
   payloadPendidikan,
   payloadPilihanProdi,
   payloadUrutanPilihan,
   queryCari,
   responseData,
} from "./schema";
import {
   cariPerguruanTinggiService,
   cariSekolahService,
   cariWilayahService,
   createPendaftaranService,
   createPilihanService,
   deletePilihanService,
   finalisasiService,
   getDetailPendaftaranService,
   getFormOptionsService,
   getMilikAkunService,
   getPendidikanFormOptionsService,
   getProdiPerguruanTinggiService,
   updateBiodataService,
   updatePilihanService,
   updateUrutanPilihanService,
   upsertKeluargaPortalService,
   upsertPendidikanPortalService,
   kartuPesertaService,
   buktiDiterimaService,
   buktiFinalisasiService,
   notifikasiPortalService,
} from "./service";

/** Formulir pendaftaran calon mahasiswa; wajib session Better Auth (bukan Keycloak). */
export const portalPendaftaranController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;
   const tags = ["Portal Pendaftaran"];
   const response = { 200: responseData };

   pasangPemeriksaanAwal(fastify, requireAkunPendaftar);

   const route = (
      method: "GET" | "POST" | "PUT" | "DELETE",
      url: string,
      schema: Record<string, unknown>,
      handler: (prisma: typeof fastify.prisma, request: FastifyRequest, reply: FastifyReply) => Promise<unknown>,
      rateLimit?: typeof rateLimitKlaim,
   ) =>
      fastify.route({
         method,
         url,
         schema: { tags, security: [], response, ...schema },
         ...(rateLimit ? { config: { rateLimit } } : {}),
         handler: async (request, reply) => await handler(prisma, request, reply),
      });

   route("GET", "", {}, getMilikAkunService);
   route("POST", "", { body: payloadCreatePendaftaran }, createPendaftaranService);
   // Didaftarkan sebelum route `/:id_pendaftar`; dibatasi lajunya karena menebak data peserta.
   route("POST", "/klaim-nasional/periksa", { body: payloadPeriksaKlaim }, periksaKlaimService, rateLimitKlaim);
   route("POST", "/klaim-nasional", { body: payloadKlaim }, klaimNasionalService, rateLimitKlaim);
   route("GET", "/form-options", {}, getFormOptionsService);
   route("GET", "/cari-wilayah", { querystring: queryCari }, cariWilayahService);
   route("GET", "/cari-sekolah", { querystring: queryCari }, cariSekolahService);
   route("GET", "/cari-perguruan-tinggi", { querystring: queryCari }, cariPerguruanTinggiService);
   route("GET", "/prodi-perguruan-tinggi/:id_all_pt", { params: id_all_pt }, getProdiPerguruanTinggiService);

   route("GET", "/:id_pendaftar", { params: id_pendaftar }, getDetailPendaftaranService);
   route("GET", "/notifikasi", {}, notifikasiPortalService);
   fastify.route({
      method: "GET",
      url: "/:id_pendaftar/kartu",
      schema: { tags, security: [], params: id_pendaftar },
      handler: async (request, reply) => await kartuPesertaService(prisma, request, reply),
   });
   fastify.route({
      method: "GET",
      url: "/:id_pendaftar/bukti-finalisasi",
      schema: { tags, security: [], params: id_pendaftar },
      handler: async (request, reply) => await buktiFinalisasiService(prisma, request, reply),
   });
   fastify.route({
      method: "GET",
      url: "/:id_pendaftar/bukti-diterima",
      schema: { tags, security: [], params: id_pendaftar },
      handler: async (request, reply) => await buktiDiterimaService(prisma, request, reply),
   });
   fastify.route({
      method: "GET",
      url: "/:id_pendaftar/bukti-daftar-ulang",
      schema: { tags, security: [], params: id_pendaftar },
      handler: async (request, reply) => await buktiDaftarUlangService(prisma, request, reply),
   });
   route("GET", "/:id_pendaftar/daftar-ulang/kuesioner", { params: id_pendaftar }, getKuesionerDaftarUlangService);
   route("POST", "/:id_pendaftar/daftar-ulang", { params: id_pendaftar, body: payloadKonfirmasiDaftarUlang }, konfirmasiDaftarUlangService);
   route("PUT", "/:id_pendaftar", { params: id_pendaftar, body: payloadBiodata }, updateBiodataService);
   route("GET", "/:id_pendaftar/berkas", { params: id_pendaftar }, getBerkasService);
   fastify.route({
      method: "GET",
      url: "/:id_pendaftar/foto",
      schema: { tags, security: [], params: id_pendaftar },
      handler: async (request, reply) => await getFotoPortalService(prisma, request, reply),
   });
   fastify.route({
      method: "PUT",
      url: "/:id_pendaftar/foto",
      schema: { tags, security: [], params: id_pendaftar },
      handler: async (request, reply) => await simpanFotoPortalService(prisma, request, reply),
   });
   // Multipart (field `file`) untuk syarat upload_berkas, JSON `{ link }` untuk syarat link.
   route("PUT", "/:id_pendaftar/berkas/:id_syarat_pendaftaran", { params: id_syarat }, simpanBerkasService);
   route("DELETE", "/:id_pendaftar/berkas/:id_syarat_pendaftaran", { params: id_syarat }, hapusBerkasService);
   fastify.route({
      method: "GET",
      url: "/:id_pendaftar/berkas/:id_syarat_pendaftaran/unduh",
      schema: { tags, security: [], params: id_syarat },
      handler: async (request, reply) => await unduhBerkasService(prisma, request, reply),
   });
   route("PUT", "/:id_pendaftar/keluarga", { params: id_pendaftar, body: payloadKeluarga }, upsertKeluargaPortalService);
   route("GET", "/:id_pendaftar/pendidikan/form-options", { params: id_pendaftar }, getPendidikanFormOptionsService);
   route("PUT", "/:id_pendaftar/pendidikan", { params: id_pendaftar, body: payloadPendidikan }, upsertPendidikanPortalService);
   route("POST", "/:id_pendaftar/pilihan-prodi", { params: id_pendaftar, body: payloadPilihanProdi }, createPilihanService);
   route("PUT", "/:id_pendaftar/pilihan-prodi/urutan", { params: id_pendaftar, body: payloadUrutanPilihan }, updateUrutanPilihanService);
   route("PUT", "/:id_pendaftar/pilihan-prodi/:id_pilihan_prodi_pendaftar", { params: id_pilihan, body: payloadPilihanProdi }, updatePilihanService);
   route("DELETE", "/:id_pendaftar/pilihan-prodi/:id_pilihan_prodi_pendaftar", { params: id_pilihan }, deletePilihanService);
   route("POST", "/:id_pendaftar/finalisasi", { params: id_pendaftar }, finalisasiService);
};
