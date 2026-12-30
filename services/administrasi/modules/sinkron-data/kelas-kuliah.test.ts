import { expect, test } from "bun:test";
import { petakanKelas, type ReferensiKelas, type SevimaKelas } from "./kelas-kuliah";

const matakuliah = { id_program_studi: "p1", id_matakuliah: "mk", id_kurikulum_prodi: "kp", id_tahun_kurikulum: "t" };
const referensi: ReferensiKelas = {
   matakuliah: new Map([["60201:2025:IE003", matakuliah]]),
   prodi: new Map([
      ["60201", "p1"],
      ["47201", "p2"],
   ]),
   sistemKuliah: new Map([["Reguler", "sk"]]),
   id_metode_pembelajaran: "m",
};
const kelas = (ubah: Partial<SevimaKelas> = {}): SevimaKelas => ({
   id: 488384,
   id_periode: "20261",
   id_kurikulum: "2025",
   kode_mata_kuliah: "IE003",
   id_program_studi: "60201",
   nama_kelas: "01",
   sistem_kuliah: "Reguler",
   daya_tampung: "35",
   tanggal_mulai: "2026-09-01",
   tanggal_selesai: "",
   is_mbkm: "0",
   is_deleted: "0",
   relation: {
      "dosen-pengajar": [
         { nip: "1", nama: "Dosen" },
         { nip: "1", nama: "Dosen" },
         { nip: null, nama: "Tanpa NIP" },
      ],
      peserta: [{ id_program_studi: "47201" }, { id_program_studi: "47201" }, { id_program_studi: "60201" }],
   },
   ...ubah,
});

test("kelas dipetakan beserta dosen dan sebaran prodi tanpa ganda", () => {
   expect(petakanKelas([kelas()], referensi)).toEqual({
      baru: [
         {
            kelas: {
               ...matakuliah,
               id_sevima: "488384",
               id_periode: 20261,
               nama: "01",
               id_sistem_kuliah: "sk",
               kapasitas: 35,
               tanggal_mulai: new Date("2026-09-01"),
               tanggal_selesai: undefined,
               is_mbkm: "TIDAK",
            },
            dosen: [{ nip: "1", nama: "Dosen" }],
            id_prodi_sebaran: ["p2", "p1"],
         },
      ],
      tidakDikenal: [],
   });
});

test("kelas terhapus diabaikan dan data yang belum ada disebut sekali", () => {
   const data = [
      kelas({ is_deleted: "1", kode_mata_kuliah: "X" }),
      kelas({ kode_mata_kuliah: "BARU" }),
      kelas({ kode_mata_kuliah: "BARU" }),
      kelas({ sistem_kuliah: "Malam" }),
   ];

   expect(petakanKelas(data, referensi)).toEqual({
      baru: [],
      tidakDikenal: ["mata kuliah BARU kurikulum 2025 prodi 60201", "sistem kuliah Malam"],
   });
});

test("sebaran hanya berisi prodi mahasiswa, bukan prodi pemilik kelas", () => {
   const lintas = kelas({ relation: { peserta: [{ id_program_studi: "47201" }] } });

   expect(petakanKelas([lintas], referensi).baru[0]).toMatchObject({ dosen: [], id_prodi_sebaran: ["p2"] });
   expect(petakanKelas([kelas({ relation: null })], referensi).baru[0]).toMatchObject({ dosen: [], id_prodi_sebaran: [] });
});
