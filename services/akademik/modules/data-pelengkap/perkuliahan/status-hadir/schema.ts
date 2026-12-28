export const schemaBody = {
   type: "object",
   required: ["kode", "nama", "terhitung_hadir", "berlaku_untuk_dosen", "berlaku_untuk_mahasiswa"],
   additionalProperties: false,
   properties: {
      kode: { type: "string", minLength: 1 },
      nama: { type: "string", minLength: 1 },
      terhitung_hadir: { type: "string", enum: ["IYA", "TIDAK"] },
      berlaku_untuk_dosen: { type: "string", enum: ["IYA", "TIDAK"] },
      berlaku_untuk_mahasiswa: { type: "string", enum: ["IYA", "TIDAK"] },
   },
};
