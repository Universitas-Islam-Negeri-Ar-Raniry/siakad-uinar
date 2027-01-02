export const responseSuccess = {
   type: "object",
   required: ["success", "data"],
   properties: {
      success: { type: "boolean" },
      message: { type: "string" },
      data: {
         type: "object",
         additionalProperties: true,
      },
   },
};

export const responseLists = {
   type: "object",
   required: ["success", "data"],
   properties: {
      success: { type: "boolean" },
      data: {
         type: "array",
         additionalProperties: true,
      },
   },
};

export const responseDataTable = {
   type: "object",
   required: ["success", "data", "total"],
   properties: {
      success: { type: "boolean" },
      data: { type: "array" },
      total: { type: "number" },
      meta: {
         type: "object",
         additionalProperties: true,
      },
   },
};

export const querystringPeriode = {
   type: "object",
   properties: {
      id_periode: { type: "integer", minimum: 1 },
   },
};

export const querystringPeriodePerHalaman = {
   type: "object",
   properties: {
      ...querystringPeriode.properties,
      limit: { type: "integer", minimum: 1, maximum: 100, default: 25 },
      page: { type: "integer", minimum: 0, default: 0 },
   },
};

export const paramsIDUuidSchema = {
   type: "object",
   required: ["id"],
   properties: {
      id: { type: "string", format: "uuid" },
   },
};
