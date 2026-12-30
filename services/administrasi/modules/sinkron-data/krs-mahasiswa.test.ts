import { expect, test } from "bun:test";
import { kumpulkanPeserta, petakanKrs, type PesertaKelas, type SevimaPerwalianKrs } from "./krs-mahasiswa";

const referensi = { periode: new Set([20261]), status: new Set(["A", "N"]) };

const perwalian = (nim: string, ubah: Partial<SevimaPerwalianKrs> = {}): SevimaPerwalianKrs => ({
   nim,
   id_periode: "20261",
   id_status_mahasiswa: "A",
   semester_mahasiswa: "3",
   ips: "3.50",
   ipk: "3.40",
   ipk_lulus: "3.40",
   sks_semester: "20",
   sks_total: "40",
   sks_lulus: "40",
   is_krs_diajukan: "1",
   is_krs_disetujui: "1",
   is_deleted: "0",
   ...ubah,
});

test("peserta dikumpulkan per NIM, kelas yang belum ada disebut hanya bila berpeserta", () => {
   const peserta: PesertaKelas = new Map();
   const kelas = (id: number, nim: string[], is_deleted = "0") => ({
      id,
      kode_mata_kuliah: "MK1",
      nama_kelas: "A",
      is_deleted,
      relation: { peserta: nim.map((item) => ({ nim: item })) },
   });
   const dikenal = new Map([
      ["1", "kelas-1"],
      ["2", "kelas-2"],
      ["3", "kelas-3"],
   ]);

   const data = [kelas(1, ["a", "b", "a"]), kelas(2, [" a "]), kelas(3, ["a"], "1"), kelas(8, []), kelas(9, ["a"])];

   expect(kumpulkanPeserta(data, dikenal, peserta)).toEqual(["kelas MK1 A (9)"]);
   expect([...peserta].map(([nim, item]) => [nim, [...item]])).toEqual([
      ["a", ["kelas-1", "kelas-2"]],
      ["b", ["kelas-1"]],
   ]);
});

test("status KRS mengikuti perwalian Sevima", () => {
   const nim = ["a", "b", "c"];
   const { krs, statusSemester, tidakDikenal } = petakanKrs(
      nim,
      [
         perwalian("a"),
         perwalian("b", { is_krs_disetujui: "0", id_status_mahasiswa: "N" }),
         perwalian("c", { is_krs_disetujui: "0", is_krs_diajukan: "0" }),
      ],
      new Map([["a", new Set(["k1", "k2"])]]),
      new Map(nim.map((item) => [item, `r-${item}`])),
      referensi,
   );

   expect(krs).toEqual([
      { id_riwayat_pendidikan: "r-a", status: "DISETUJUI", id_kelas_kuliah: ["k1", "k2"] },
      { id_riwayat_pendidikan: "r-b", status: "PENGAJUAN", id_kelas_kuliah: [] },
      { id_riwayat_pendidikan: "r-c", status: "DRAFT", id_kelas_kuliah: [] },
   ]);
   expect(statusSemester).toHaveLength(3);
   expect(statusSemester[1]).toMatchObject({ id_riwayat_pendidikan: "r-b", id_semester: 20261, id_status_mahasiswa: "N", semester: 3 });
   expect(tidakDikenal).toEqual([]);
});

test("mahasiswa tanpa data pendukung dilewati dan disebut", () => {
   const { krs, tidakDikenal } = petakanKrs(
      ["asing", "tanpa", "hapus", "status"],
      [perwalian("asing"), perwalian("hapus", { is_deleted: "1" }), perwalian("status", { id_status_mahasiswa: "X" })],
      new Map(),
      new Map([
         ["tanpa", "r1"],
         ["hapus", "r2"],
         ["status", "r3"],
      ]),
      referensi,
   );

   expect(krs).toEqual([]);
   expect(tidakDikenal).toEqual(["NIM asing", "perwalian NIM tanpa", "perwalian NIM hapus", "status X"]);
});
