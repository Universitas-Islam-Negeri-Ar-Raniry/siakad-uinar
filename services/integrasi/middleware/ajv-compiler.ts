import Ajv from "ajv";
import type { ErrorObject } from "ajv";
import addFormats from "ajv-formats";
import localize from "ajv-i18n";
import type { FastifyError, FastifyInstance } from "fastify";
import { galat, type RincianGalat } from "../common/schema";

const keRincian = (item: ErrorObject): RincianGalat => {
   if (item.keyword === "additionalProperties") {
      return { field: String(item.params.additionalProperty), message: "Parameter tidak dikenal" };
   }

   const jalur = item.instancePath.replace(/^\//, "");

   return { field: jalur || String(item.params.missingProperty ?? ""), message: item.message ?? "Nilai tidak valid" };
};

/**
 * Berbeda dari layanan lain, parameter tak dikenal ditolak dan bukan dibuang: salah ketik nama
 * filter tidak boleh diam-diam mengembalikan seluruh data.
 */
export function pasangValidasi(fastify: FastifyInstance) {
   const ajv = new Ajv({ allErrors: true, removeAdditional: false, useDefaults: true, coerceTypes: true });
   addFormats(ajv);

   fastify.setValidatorCompiler(({ schema }) => ajv.compile(schema));

   fastify.setNotFoundHandler((_request, reply) => reply.status(404).send(galat("Alamat tidak ditemukan")));

   fastify.setErrorHandler((error: FastifyError, request, reply) => {
      if (error.validation) {
         const validasi = error.validation as ErrorObject[];
         localize.id(validasi);

         return reply.status(400).send(galat("Parameter tidak valid", validasi.map(keRincian)));
      }

      if (error.statusCode === 429) {
         return reply.status(429).send(galat("Batas permintaan terlampaui"));
      }

      if (error.statusCode && error.statusCode >= 400 && error.statusCode < 500) {
         return reply.status(error.statusCode).send(galat("Permintaan tidak dapat diproses"));
      }

      // Pesan galat dan URL asli tidak dicatat karena bisa memuat NIM.
      request.log.error(
         { rute: request.routeOptions.url, nama: error.name, kode: error.code },
         "Permintaan gagal diproses",
      );

      return reply.status(500).send(galat("Terjadi kesalahan pada server"));
   });
}
