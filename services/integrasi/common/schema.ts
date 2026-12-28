export const propertiHalaman = {
   page: { type: "integer", minimum: 1, default: 1 },
   limit: { type: "integer", minimum: 1, maximum: 200, default: 50 },
};

export const queryHalaman = {
   type: "object",
   properties: propertiHalaman,
   additionalProperties: false,
};

export const queryKosong = {
   type: "object",
   properties: {},
   additionalProperties: false,
};

const objek = (properties: object) => ({ type: "object", properties });

export const responsSatu = (properti: object) => objek({ success: { type: "boolean" }, data: objek(properti) });

export const responsDaftar = (properti: object) =>
   objek({ success: { type: "boolean" }, data: { type: "array", items: objek(properti) } });

export const responsHalaman = (properti: object) =>
   objek({
      success: { type: "boolean" },
      data: { type: "array", items: objek(properti) },
      meta: objek({ page: { type: "integer" }, limit: { type: "integer" }, total: { type: "integer" } }),
   });

export type RincianGalat = { field: string; message: string };

export const galat = (message: string, errors: RincianGalat[] = []) => ({ success: false as const, message, errors });
