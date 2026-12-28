export const id_periode_pendaftaran_publik = {
   type: "object",
   required: ["id"],
   properties: {
      id: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

const periodePublik = {
   type: "object",
   additionalProperties: true,
};

export const responsePeriodePublikList = {
   type: "object",
   required: ["success", "data"],
   properties: {
      success: { type: "boolean" },
      data: { type: "array", items: periodePublik },
   },
};

export const responsePeriodePublikDetail = {
   type: "object",
   required: ["success", "data"],
   properties: {
      success: { type: "boolean" },
      data: periodePublik,
   },
};
