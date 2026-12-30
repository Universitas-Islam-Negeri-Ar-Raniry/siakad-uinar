import { expect, test } from "bun:test";
import { petakanMataKuliahKurikulum, type SevimaMataKuliahKurikulum } from "./mata-kuliah-kurikulum";

const referensi = {
   prodi: new Map([
      ["60201", "prodi-ie"],
      ["59201", "prodi-ti"],
   ]),
   kurikulum: new Map([["prodi-ie:2025", { id_kurikulum_prodi: "kp", id_tahun_kurikulum: "tahun" }]]),
   id_nilai_min: "c",
};
const mataKuliah = new Map([["IE003", "mk-3"]]);
const baris = (ubah: Partial<SevimaMataKuliahKurikulum> = {}): SevimaMataKuliahKurikulum => ({
   id_program_studi: "60201",
   id_kurikulum: "2025",
   kode_mata_kuliah: " IE003 ",
   semester: "3",
   is_paket: "1",
   wajib_pilihan: "W",
   is_deleted: "0",
   ...ubah,
});

test("mata kuliah dipetakan ke kurikulum prodinya", () => {
   const data = [baris(), baris({ semester: "4", is_paket: "0", wajib_pilihan: "P" })];
   const kunci = { id_program_studi: "prodi-ie", id_matakuliah: "mk-3", id_kurikulum_prodi: "kp" };

   expect(petakanMataKuliahKurikulum(data, mataKuliah, referensi)).toEqual({
      baru: [
         { ...kunci, semester: 3, status: "WAJIB", is_paket: "IYA", genap_ganjil: "ganjil" },
         { ...kunci, semester: 4, status: "PILIHAN", is_paket: "TIDAK", genap_ganjil: "genap" },
      ],
      tidakDikenal: [],
   });
});

test("yang terhapus diabaikan, yang acuannya belum ada dilewati dan disebut sekali", () => {
   const data = [
      baris({ is_deleted: "1", id_program_studi: "1" }),
      baris({ id_program_studi: "99999" }),
      baris({ id_program_studi: "59201" }),
      baris({ kode_mata_kuliah: "BARU" }),
      baris({ kode_mata_kuliah: "BARU" }),
   ];

   expect(petakanMataKuliahKurikulum(data, mataKuliah, referensi)).toEqual({
      baru: [],
      tidakDikenal: ["prodi 99999", "kurikulum 2025 prodi 59201", "mata kuliah BARU"],
   });
});
