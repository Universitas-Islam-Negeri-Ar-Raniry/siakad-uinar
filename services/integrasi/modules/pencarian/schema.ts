const teks = { type: "string" };
const teksAtauKosong = { type: "string", nullable: true };
const objek = (properties: object) => ({ type: "object", properties });

const periode = objek({ kode: teks, nama: teks });
const akm = { periode, semester: { type: "integer" } };

export const badanPencarian = {
   type: "object",
   required: ["nim"],
   properties: { nim: { type: "string", minLength: 1, maxLength: 50 } },
   additionalProperties: false,
};

// Tanpa pembungkus success/data: bentuknya mengikuti kontrak dengan aplikasi persuratan.
export const responsPencarian = objek({
   periode_berjalan: periode,
   periode_sebelumnya: periode,
   mahasiswa: {
      ...objek({
         nim: teks,
         nama: teks,
         prodi: objek({ kode_pddikti: teks, nama: teks }),
         fakultas: objek({ id: teks, singkatan: teks, nama: teks }),
         status: { type: "string", enum: ["aktif", "cuti", "nonaktif", "lulus"] },
         akm_terakhir: { ...objek(akm), nullable: true },
         akm_dua_periode: { type: "array", items: objek({ ...akm, status: { type: "string", enum: ["aktif", "cuti", "nonaktif"] } }) },
         tempat_lahir: teksAtauKosong,
         tanggal_lahir: teksAtauKosong,
         kebangsaan: teksAtauKosong,
         alamat: teksAtauKosong,
         judul_tugas_akhir: teksAtauKosong,
      }),
      nullable: true,
   },
});

export const responsGagal = objek({
   success: { type: "boolean" },
   message: teks,
   errors: { type: "array", items: objek({ field: teks, message: teks }) },
});
