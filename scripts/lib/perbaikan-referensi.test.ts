import { expect, test } from "bun:test";
import { petakanReferensi, susunRencana } from "./perbaikan-referensi";

const agama = [
   { id: 1, nama: "Islam" },
   { id: 2, nama: "Kristen" },
   { id: 99, nama: "Lainnya" },
];

test("ID yang bergeser diganti, yang belum ada ditambah, dan sisanya dihapus", () => {
   const lama = [
      { id: 1, nama: "Kristen" },
      { id: 2, nama: "Kristen" },
      { id: 3, nama: "Islam" },
   ];

   expect(susunRencana(lama, agama)).toEqual({ tambah: [agama[2]], ganti: [agama[0]], hapus: [3] });
});

test("referensi yang sudah benar tidak diubah", () => {
   expect(susunRencana(agama, agama)).toEqual({ tambah: [], ganti: [], hapus: [] });
});

test("ID ganda dari Feeder ditolak", () => {
   expect(() => susunRencana([], [agama[0], agama[0]])).toThrow("ID ganda");
});

test("ID dibaca sebagai angka dan nama dirapikan", () => {
   expect(petakanReferensi([{ id_agama: "7 ", nama_agama: "Non  Aktif  " }], "id_agama", "nama_agama")).toEqual([
      { id: 7, nama: "Non Aktif" },
   ]);
});

test("ID kosong menghentikan perbaikan", () => {
   expect(() => petakanReferensi([{ id: null, nama: "A" }], "id", "nama")).toThrow("tidak sah");
});

test("ID 0 tanpa nama tetap disimpan", () => {
   expect(petakanReferensi([{ id: 0, nama: "" }], "id", "nama")).toEqual([{ id: 0, nama: "" }]);
});
