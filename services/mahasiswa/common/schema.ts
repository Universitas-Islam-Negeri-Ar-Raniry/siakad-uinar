export const responseSubmitSuccess = {
   type: "object",
   required: ["success", "message"],
   properties: {
      success: { type: "boolean" },
      message: { type: "string" },
      content: { type: "array" },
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

export const paramsIDSchema = {
   type: "object",
   required: ["id"],
   properties: {
      id: { type: "integer", minimum: 1 },
   },
};

export const paramsIDUuidSchema = {
   type: "object",
   required: ["id"],
   properties: {
      id: { type: "string", format: "uuid" },
   },
};

export const paginationQuerySchema = {
   type: "object",
   required: ["limit", "page"],
   properties: {
      limit: { type: "number" },
      page: { type: "number" },
   },
};

export type querystring = {
   limit?: number;
   page?: number;
   search?: string;
   id_fakultas?: string | null;
   take?: number;
   skip?: number;
};
