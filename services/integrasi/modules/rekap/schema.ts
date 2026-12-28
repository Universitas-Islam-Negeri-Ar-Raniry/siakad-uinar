import { propertiAngkatan, responsFakultas, responsStatus } from "../mahasiswa/schema";

export const queryRekap = {
   type: "object",
   properties: {
      ...propertiAngkatan,
      id_program_studi: { type: "string", format: "uuid" },
      id_fakultas: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

const teks = { type: "string" };

export const propertiRekap = {
   program_studi: { type: "object", properties: { id: teks, kode: teks, nama: teks } },
   fakultas: responsFakultas,
   angkatan: { type: "integer" },
   status: responsStatus,
   jumlah: { type: "integer" },
};
