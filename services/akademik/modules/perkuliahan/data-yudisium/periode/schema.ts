import { IyaTidak } from "../../../../../types/iya_tidak";
import { StatusPeriodeYudisium } from "../../../../../types/status_periode_yudisium";

export interface FilterParams {
   take: number;
   skip: number;
   id_periode: number;
   status: StatusPeriodeYudisium | null | undefined;
   predikat_otomatis: IyaTidak | null | undefined;
}

export const payloadPeriodeYudisium = {
   type: "object",
   required: [
      "id_periode",
      "nama",
      "status",
      "tanggal_awal_pendaftaran",
      "tanggal_akhir_pendaftaran",
      "predikat_otomatis",
      "program_studi_yudisium",
   ],
   properties: {
      id_periode: { type: "number", minimum: 5 },
      nama: { type: "string", minLength: 1 },
      status: { type: "string", enum: ["PUBLISH", "DRAFT"] },
      tanggal_awal_pendaftaran: { type: "string", format: "date" },
      tanggal_akhir_pendaftaran: { type: "string", format: "date" },
      predikat_otomatis: { type: "string", enum: ["IYA", "TIDAK"] },
      program_studi_yudisium: {
         type: "array",
         minItems: 1,
         items: {
            type: "object",
            required: ["id_program_studi", "checked"],
            properties: {
               id_program_studi: { type: "string", format: "uuid" },
               checked: { type: "boolean" },
            },
            additionalProperties: false,
         },
      },
   },
   additionalProperties: false,
};

export const id_periode_yudisium = {
   type: "object",
   required: ["id_periode_yudisium"],
   properties: {
      id_periode_yudisium: { type: "string", format: "uuid" },
   },
};
