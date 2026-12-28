export type cariMahasiswa = {
   type: "object";
   required: ["keyword"];
   properties: {
      keyword: { type: "string"; minLength: 1 };
   };
   additionalProperties: false;
};

export const payloadPesertaWisuda = {
   type: "object",
   required: [
      "id_riwayat_pendidikan",
      "id_periode_wisuda",
      "setuju_ikut_wisuda",
      "validasi_mengikuti_wisuda",
      "hadir_dalam_wisuda",
      "jumlah_undangan",
      "ipk",
      "id_peserta_yudisium",
   ],
   properties: {
      id_riwayat_pendidikan: { type: "string", format: "uuid" },
      id_periode_wisuda: { type: "string", format: "uuid" },
      setuju_ikut_wisuda: { type: "string", enum: ["IYA", "TIDAK"] },
      validasi_mengikuti_wisuda: { type: "string", enum: ["IYA", "TIDAK"] },
      hadir_dalam_wisuda: { type: "string", enum: ["IYA", "TIDAK"] },
      jumlah_undangan: { type: "number", minimum: 0 },
      ipk: { type: "number", minimum: 0 },
      id_peserta_yudisium: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};

export const id_peserta_wisuda = {
   type: "object",
   required: ["id_peserta_wisuda"],
   properties: {
      id_peserta_wisuda: { type: "string", format: "uuid" },
   },
   additionalProperties: false,
};
