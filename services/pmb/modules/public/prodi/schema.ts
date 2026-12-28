export const idProgramStudiPublik = {
   type: "object",
   required: ["id"],
   properties: { id: { type: "string", format: "uuid" } },
   additionalProperties: false,
};

const prodiPublik = {
   type: "object",
   additionalProperties: true,
};

export const responseProdiPublikList = {
   type: "object",
   required: ["success", "data"],
   properties: {
      success: { type: "boolean" },
      data: { type: "array", items: prodiPublik },
   },
};

export const responseProdiPublikDetail = {
   type: "object",
   required: ["success", "data"],
   properties: {
      success: { type: "boolean" },
      data: prodiPublik,
   },
};
