import { Prisma } from "../../../generated/prisma/client";
import Ajv from "ajv";
import ajvErrors from "ajv-errors";
import addFormats from "ajv-formats";
import { FastifyError, FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import fp from "fastify-plugin";
import localize from "ajv-i18n";

const toFullPath = (instancePath: string | undefined, property?: string): string | undefined => {
   const base = instancePath?.replace(/^\//, "");
   if (!base) return property;
   return property ? `${base}/${property}` : base;
};

const getFieldAndMessage = (err: any): { field?: string; message?: string } => {
   if (err.keyword === "errorMessage" && Array.isArray(err.params?.errors)) {
      const nested = err.params.errors.find((e: any) => e.keyword === "required" && e.params?.missingProperty) ?? err.params.errors[0];
      const field = toFullPath(nested?.instancePath ?? err.instancePath, nested?.params?.missingProperty);
      return { field, message: err.message };
   }

   if (err.keyword === "required") {
      return { field: toFullPath(err.instancePath, err.params?.missingProperty), message: "Field wajib diisi" };
   }

   const field = err.instancePath?.replace(/^\//, "");
   if (!field) return {};

   // 🔥 tambahan penting di sini
   if (err.keyword === "minLength") {
      return {
         field,
         message: "Field wajib diisi",
      };
   }

   if (err.keyword === "format" && err.params?.format === "date") {
      return { field, message: "Format tanggal harus YYYY-MM-DD" };
   }

   if (err.keyword === "enum") {
      return { field, message: "Nilai tidak valid" };
   }

   return { field, message: err.message };
};

const formatValidationErrors = (validation: Array<any>): Record<string, string> => {
   return validation.reduce(
      (acc, err: any) => {
         const result = getFieldAndMessage(err);
         if (result.field && result.message) {
            acc[result.field] = result.message;
         }
         return acc;
      },
      {} as Record<string, string>,
   );
};

const ajvCompilerPlugin: FastifyPluginAsync = async (fastify) => {
   const ajv = new Ajv({
      allErrors: true,
      removeAdditional: true,
      useDefaults: true,
      coerceTypes: true,
      // Untuk custom error messages
      $data: true,
   });

   // Add formats (email, date, uri, etc.)
   addFormats(ajv);

   // Add custom error messages support
   ajvErrors(ajv);

   // Custom formats
   ajv.addFormat("decimal", /^-?\d+(\.\d+)?$/);
   ajv.addFormat("phone", /^(\+62|62|0)8[1-9]\d{6,11}$/);

   fastify.setValidatorCompiler(({ schema }) => {
      return ajv.compile(schema);
   });

   // Custom error formatter
   fastify.setErrorHandler((error: FastifyError, request: FastifyRequest, reply: FastifyReply) => {
      if (error.validation) {
         localize.id(error.validation);

         return reply.status(400).send({
            success: false,
            message: "Validasi gagal",
            errors: formatValidationErrors(error.validation),
         });
      }

      /*
   |--------------------------------------------------------------------------
   | PRISMA ERROR HANDLER
   |--------------------------------------------------------------------------
   */

      if (error instanceof Prisma.PrismaClientKnownRequestError) {
         if (error.code === "P2003") {
            return reply.status(400).send({
               success: false,
               message: "Data gagal diproses karena referensi data tidak valid.",
            });
         }

         if (error.code === "P2002") {
            return reply.status(400).send({
               success: false,
               message: "Data sudah digunakan sebelumnya (duplikat).",
            });
         }
      }

      fastify.log.error(error);

      const statusCode = error.statusCode && error.statusCode >= 400 ? error.statusCode : 500;

      return reply.status(statusCode).send({
         success: false,
         message: statusCode >= 500 ? "Terjadi kesalahan pada server." : "Permintaan tidak dapat diproses.",
      });
   });
};

export default fp(ajvCompilerPlugin, { name: "ajv-compiler" });
export { formatValidationErrors };
