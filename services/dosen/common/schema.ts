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
