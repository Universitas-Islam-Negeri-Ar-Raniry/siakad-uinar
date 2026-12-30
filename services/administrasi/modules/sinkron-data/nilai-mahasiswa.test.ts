import { expect, test } from "bun:test";
import { bandingkanNilai, type NilaiTersimpan, type SevimaKhs } from "./nilai-mahasiswa";

const khs = (ubah: Partial<SevimaKhs> = {}): SevimaKhs => ({
   id_kelas: 1,
   kode_mata_kuliah: "MK1",
   nama_kelas: "A",
   sks: "3",
   nilai_huruf: "A-",
   nilai_angka: "3.67",
   nilai_numerik: "88.50",
   is_pakai: "1",
   is_lulus: "1",
   is_deleted: "0",
   ...ubah,
});
const kosong: NilaiTersimpan = {
   id: "d1",
   nim: "a",
   id_sevima: "1",
   terkunci: false,
   nilai_huruf: null,
   nilai_angka: null,
   nilai_indeks: null,
   nilai_bobot: null,
   is_lulus: null,
   transkrip: "IYA",
};
const terisi: NilaiTersimpan = {
   ...kosong,
   nilai_huruf: "A-",
   nilai_angka: 88.5,
   nilai_indeks: 3.67,
   nilai_bobot: 11.01,
   is_lulus: "LULUS",
};
const bandingkan = (daftar: SevimaKhs[], tersimpan: NilaiTersimpan[]) =>
   bandingkanNilai([{ nim: " a ", is_deleted: "0", relation: { khs: daftar } }], tersimpan);

test("nilai kosong diisi dan bobotnya dihitung dari SKS", () => {
   expect(bandingkan([khs()], [kosong])).toEqual({
      perubahan: [
         {
            id: "d1",
            nilai: {
               nilai_huruf: "A-",
               nilai_angka: 88.5,
               nilai_indeks: 3.67,
               nilai_bobot: 11.01,
               is_lulus: "LULUS",
               transkrip: "IYA",
            },
         },
      ],
      tidakDikenal: [],
   });
});

test("nilai yang sama tidak ditulis ulang, yang berbeda ditimpa", () => {
   expect(bandingkan([khs()], [terisi]).perubahan).toEqual([]);

   const ubah = khs({ nilai_huruf: "E", nilai_angka: "0.00", nilai_numerik: "", is_lulus: "0", is_pakai: "0" });
   expect(bandingkan([ubah], [terisi]).perubahan[0].nilai).toEqual({
      nilai_huruf: "E",
      nilai_angka: null,
      nilai_indeks: 0,
      nilai_bobot: 0,
      is_lulus: "TIDAK_LULUS",
      transkrip: "TIDAK",
   });
});

test("nilai buatan SIAKAD, nilai kosong, dan yang terhapus di Sevima tidak mengubah apa pun", () => {
   expect(bandingkan([khs({ nilai_huruf: "B" })], [{ ...terisi, terkunci: true }])).toEqual({ perubahan: [], tidakDikenal: [] });
   expect(bandingkan([khs({ nilai_huruf: "" }), khs({ nilai_huruf: null }), khs({ is_deleted: "1" })], [terisi]).perubahan).toEqual([]);
});

test("nilai tanpa KRS di SIAKAD dilewati dan kelasnya disebut sekali", () => {
   expect(bandingkan([khs({ id_kelas: 9 }), khs({ id_kelas: 9 })], [kosong])).toEqual({
      perubahan: [],
      tidakDikenal: ["KRS kelas MK1 A (9)"],
   });
});
