import { propertiHalaman } from "../../common/schema";
import { JENIS_STATUS } from "./aturan";

const teks = { type: "string" };
const teksAtauKosong = { type: "string", nullable: true };

export const propertiAngkatan = { angkatan: { type: "integer", minimum: 1900, maximum: 2999 } };

export const paramsNim = {
   type: "object",
   required: ["nim"],
   properties: { nim: { type: "string", minLength: 1, maxLength: 50 } },
};

export const badanNim = { ...paramsNim, additionalProperties: false };

export const queryMahasiswa = {
   type: "object",
   properties: {
      ...propertiHalaman,
      ...propertiAngkatan,
      id_program_studi: { type: "string", format: "uuid" },
      id_fakultas: { type: "string", format: "uuid" },
      status_jenis: { type: "string", enum: JENIS_STATUS },
      status: { type: "string", minLength: 1, maxLength: 10 },
   },
   // Kode status berasal dari dua daftar berbeda, jadi jenisnya harus selalu disebut.
   dependencies: { status: ["status_jenis"], status_jenis: ["status"] },
   additionalProperties: false,
};

export const responsStatus = {
   type: "object",
   nullable: true,
   properties: { jenis: teks, kode: teks, nama: teksAtauKosong },
};

export const responsFakultas = { type: "object", properties: { id: teks, kode: teks, singkatan: teks, nama: teks } };

export const propertiMahasiswa = {
   nim: teks,
   nama: teksAtauKosong,
   program_studi: { type: "object", properties: { id: teks, kode: teks, nama: teks, jenjang: teks } },
   fakultas: responsFakultas,
   angkatan: { type: "integer" },
   status: responsStatus,
};

export const propertiDetailMahasiswa = {
   ...propertiMahasiswa,
   jenis_kelamin: teksAtauKosong,
   tempat_lahir: teksAtauKosong,
   tanggal_lahir: teksAtauKosong,
   kewarganegaraan: { type: "object", nullable: true, properties: { kode: teks, nama: teksAtauKosong } },
   status_semester: {
      type: "array",
      items: {
         type: "object",
         properties: {
            periode: { type: "object", properties: { id_periode: { type: "integer" }, nama: teks } },
            semester: { type: "integer", nullable: true },
            status: { type: "object", properties: { kode: teks, nama: teksAtauKosong } },
         },
      },
   },
};
