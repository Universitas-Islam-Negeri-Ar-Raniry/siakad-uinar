const teks = { type: "string" };
const teksAtauKosong = { type: "string", nullable: true };

export const propertiFakultas = { id: teks, kode: teks, singkatan: teks, nama: teks };

export const propertiProgramStudi = { id: teks, kode: teks, nama: teks, jenjang: teks, id_fakultas: teks, aktif: { type: "boolean" } };

export const propertiPeriode = {
   id_periode: { type: "integer" },
   nama: teks,
   aktif: { type: "boolean" },
   tanggal_awal_kuliah: teksAtauKosong,
   tanggal_akhir_kuliah: teksAtauKosong,
};

export const propertiStatus = { jenis: teks, kode: teks, nama: teksAtauKosong };
