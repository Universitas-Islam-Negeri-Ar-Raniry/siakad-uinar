export const payloadSistemKuliah = {
   type: "object",
   required: ["nama"],
   properties: {
      nama: { type: "string", minLength: 1 },
   },
   additionalProperties: false,
};

export const id_sistem_kuliah = {
   type: "object",
   required: ["id_sistem_kuliah"],
   properties: {
      id_sistem_kuliah: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};
