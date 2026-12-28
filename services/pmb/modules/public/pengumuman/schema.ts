export const idPengumumanPublik = {
   type: "object",
   required: ["id"],
   properties: { id: { type: "string", format: "uuid" } },
   additionalProperties: false,
};

const pengumumanPublik = { type: "object", additionalProperties: true };

export const responsePengumumanPublikList = {
   type: "object",
   required: ["success", "data"],
   properties: {
      success: { type: "boolean" },
      data: { type: "array", items: pengumumanPublik },
   },
};

export const responsePengumumanPublikDetail = {
   type: "object",
   required: ["success", "data"],
   properties: { success: { type: "boolean" }, data: pengumumanPublik },
};
