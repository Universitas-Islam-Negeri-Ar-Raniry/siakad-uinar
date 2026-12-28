import { expect, test } from "bun:test";
import { ringkasKurikulumProdi, type SevimaKurikulum } from "./kurikulum-prodi";

const referensi = { prodi: new Map([["60201", "prodi-ie"]]), tahun: new Map([[2025, "tahun-2025"]]) };
const baris = (ubah: Partial<SevimaKurikulum> = {}): SevimaKurikulum => ({
   id_program_studi: "60201",
   id_kurikulum: "2025",
   is_deleted: "0",
   ...ubah,
});

test("mata kuliah dari prodi dan tahun yang sama menjadi satu kurikulum", () => {
   expect(ringkasKurikulumProdi([baris(), baris()], referensi)).toEqual({
      kurikulum: [{ id_program_studi: "prodi-ie", id_tahun_kurikulum: "tahun-2025" }],
      tidakDikenal: [],
   });
});

test("baris yang dihapus di Sevima diabaikan", () => {
   expect(ringkasKurikulumProdi([baris({ is_deleted: "1" }), baris({ is_deleted: "1", id_program_studi: "9" })], referensi)).toEqual({
      kurikulum: [],
      tidakDikenal: [],
   });
});

test("prodi dan tahun yang tidak dikenal dilewati dan disebut sekali", () => {
   const data = [baris({ id_program_studi: "99999" }), baris({ id_program_studi: "99999" }), baris({ id_kurikulum: "2030" })];

   expect(ringkasKurikulumProdi(data, referensi)).toEqual({ kurikulum: [], tidakDikenal: ["prodi 99999", "tahun 2030"] });
});
