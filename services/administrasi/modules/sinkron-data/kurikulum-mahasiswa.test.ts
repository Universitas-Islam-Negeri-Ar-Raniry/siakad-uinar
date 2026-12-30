import { expect, test } from "bun:test";
import { ambilTahunKurikulum, petakanKurikulumMahasiswa, type RiwayatKurikulum } from "./kurikulum-mahasiswa";

const tujuan = { id_kurikulum_prodi: "kp-2024", id_tahun_kurikulum: "tahun-2024" };
const referensi = new Map([["prodi:2024", tujuan]]);
const riwayat = (ubah: Partial<RiwayatKurikulum> = {}): RiwayatKurikulum => ({
   id: "r1",
   nim: "1",
   id_prodi: "prodi",
   kode_prodi: "86108",
   id_kurikulum_prodi: null,
   id_tahun_kurikulum: null,
   ...ubah,
});

test("baris terhapus, tanpa kurikulum, atau tanpa NIM diabaikan", () => {
   const data = [
      { nim: " 1 ", id_kurikulum: "2024", is_deleted: "0" },
      { nim: "2", id_kurikulum: "2024", is_deleted: "1" },
      { nim: "3", id_kurikulum: "", is_deleted: "0" },
      { nim: "", id_kurikulum: "2024", is_deleted: "0" },
   ];

   expect([...ambilTahunKurikulum(data)]).toEqual([["1", 2024]]);
});

test("yang kosong atau berbeda diperbarui bersama, yang sudah sama dilewati", () => {
   const daftar = [
      riwayat(),
      riwayat({ id: "r2", nim: "2", id_kurikulum_prodi: "kp-2015", id_tahun_kurikulum: "tahun-2015" }),
      riwayat({ id: "r3", nim: "3", ...tujuan }),
      riwayat({ id: "r4", nim: "4", ...tujuan, id_tahun_kurikulum: null }),
   ];
   const tahun = new Map(daftar.map((item) => [item.nim, 2024]));

   expect(petakanKurikulumMahasiswa(tahun, daftar, referensi)).toEqual({
      perubahan: [{ ...tujuan, id_riwayat: ["r1", "r2", "r4"] }],
      tidakDikenal: [],
   });
});

test("kurikulum yang belum dimiliki prodi dilewati dan disebut sekali", () => {
   const daftar = [riwayat(), riwayat({ id: "r2", nim: "2" })];
   const tahun = new Map([
      ["1", 2030],
      ["2", 2030],
   ]);

   expect(petakanKurikulumMahasiswa(tahun, daftar, referensi)).toEqual({
      perubahan: [],
      tidakDikenal: ["kurikulum 2030 prodi 86108"],
   });
});
