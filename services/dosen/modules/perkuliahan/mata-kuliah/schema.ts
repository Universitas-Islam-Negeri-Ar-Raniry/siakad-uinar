import { querystringPeriodePerHalaman, responseLists } from "../../../common/schema";

export const querystringDaftar = {
   type: "object",
   properties: {
      ...querystringPeriodePerHalaman.properties,
      search: { type: "string", maxLength: 100 },
      tahun_kurikulum: { type: "integer", minimum: 1 },
      id_program_studi: { type: "string", format: "uuid" },
      id_kelompok_matakuliah: { type: "string", maxLength: 50 },
   },
};

export const responseOptions = {
   ...responseLists,
   properties: {
      ...responseLists.properties,
      filter: {
         type: "object",
         additionalProperties: true,
      },
   },
};
