import { expect, test } from "bun:test";
import { angkatanDariPeriode, tentukanStatus, whereMahasiswa } from "./aturan";

test("angkatan adalah tahun pada periode masuk", () => {
   expect(angkatanDariPeriode(20221)).toBe(2022);
   expect(angkatanDariPeriode(20193)).toBe(2019);
});

test("status keluar mengalahkan status mahasiswa", () => {
   const aktif = { id: "A", nama: "Aktif" };

   expect(tentukanStatus({ status_mahasiswa: aktif, lulus_do: { jenis_keluar: { id: "1", nama: "Lulus" } } })).toEqual({
      jenis: "JENIS_KELUAR",
      kode: "1",
      nama: "Lulus",
   });
   expect(tentukanStatus({ status_mahasiswa: aktif, lulus_do: null })).toEqual({ jenis: "STATUS_MAHASISWA", kode: "A", nama: "Aktif" });
   expect(tentukanStatus({ status_mahasiswa: null, lulus_do: null })).toBeNull();
});

test("filter diterjemahkan tanpa mencampur dua daftar status", () => {
   expect(whereMahasiswa({})).toEqual({});
   expect(whereMahasiswa({ angkatan: 2022 })).toEqual({ id_periode_masuk: { gte: 20220, lte: 20229 } });
   expect(whereMahasiswa({ id_program_studi: "p", id_fakultas: "f" })).toEqual({ id_prodi: "p", program_studi: { id_fakultas: "f" } });
   expect(whereMahasiswa({ status_jenis: "STATUS_MAHASISWA", status: "A" })).toEqual({ id_status_mahasiswa: "A", lulus_do: { is: null } });
   expect(whereMahasiswa({ status_jenis: "JENIS_KELUAR", status: "1" })).toEqual({ lulus_do: { is: { id_jenis_keluar: "1" } } });
});
