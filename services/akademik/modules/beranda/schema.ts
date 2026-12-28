export const angkatan = {
   type: "object",
   required: ["angkatan"],
   properties: {
      angkatan: { type: "number", minimum: 1 },
   },
};

export const jenjang = {
   type: "object",
   required: ["jenjang"],
   properties: {
      jenjang: { type: "string", format: "uuid" },
   },
};

export const id_fakultas = {
   type: "object",
   properties: {
      id_fakultas: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
   },
};

export const id_program_studi = {
   type: "object",
   properties: {
      id_program_studi: { anyOf: [{ type: "null" }, { type: "string", maxLength: 0 }, { type: "string", format: "uuid" }] },
   },
};

export interface FilterValues {
   angkatan: number;
   jenjang?: string;
   id_fakultas?: string;
   id_program_studi?: string;
}
