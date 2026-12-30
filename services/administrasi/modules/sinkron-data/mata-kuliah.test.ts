import { expect, test } from "bun:test";
import { petakanMataKuliah, type ReferensiMataKuliah, type SevimaMataKuliah } from "./mata-kuliah";

const referensi: ReferensiMataKuliah = {
   prodi: new Map([["79203", "prodi-bsa"]]),
   tahun: new Map([[2024, "tahun-2024"]]),
   kelompok: new Set(["B"]),
   jenis: new Map([["Kuliah (Model 1)", "jenis-1"]]),
};
const baris = (ubah: Partial<SevimaMataKuliah> = {}): SevimaMataKuliah => ({
   id_kurikulum: "2024",
   kode: "BSA018",
   nama: "Metodologi Penelitian",
   nama_en: "",
   kode_kelompok: "",
   id_program_studi: "79203",
   jenis: "Kuliah (Model 1)",
   sks: "3",
   sks_tatap_muka: "2",
   sks_praktikum: "1",
   sks_simulasi: "",
   is_deleted: "0",
   ...ubah,
});

test("mata kuliah dipetakan dan nilai kosong menjadi null atau nol", () => {
   expect(petakanMataKuliah([baris({ kode: " BSA018 " })], referensi)).toEqual({
      mataKuliah: [
         {
            kode: "BSA018",
            nama: "Metodologi Penelitian",
            nama_en: null,
            id_program_studi: "prodi-bsa",
            id_tahun_kurikulum: "tahun-2024",
            id_kelompok_matakuliah: null,
            id_mapping_jenis_matakuliah: "jenis-1",
            sks: 3,
            sks_tatap_muka: 2,
            sks_praktek: 1,
            sks_simulasi: 0,
         },
      ],
      tidakDikenal: [],
   });
});

test("kelompok dan jenis yang tidak dikenal dikosongkan tanpa melewati mata kuliahnya", () => {
   const { mataKuliah } = petakanMataKuliah(
      [baris({ kode_kelompok: "B" }), baris({ kode: "X", kode_kelompok: "Z", jenis: null })],
      referensi,
   );

   expect(mataKuliah.map((item) => [item.id_kelompok_matakuliah, item.id_mapping_jenis_matakuliah])).toEqual([
      ["B", "jenis-1"],
      [null, null],
   ]);
});

test("yang terhapus diabaikan, kode ganda diambil sekali, prodi dan tahun asing disebut", () => {
   const data = [
      baris({ is_deleted: "1", id_program_studi: "1" }),
      baris(),
      baris({ nama: "Ganda" }),
      baris({ kode: "A", id_program_studi: "99999" }),
      baris({ kode: "B", id_kurikulum: "2030" }),
   ];
   const hasil = petakanMataKuliah(data, referensi);

   expect(hasil.mataKuliah.map((item) => item.nama)).toEqual(["Metodologi Penelitian"]);
   expect(hasil.tidakDikenal).toEqual(["prodi 99999", "tahun 2030"]);
});
