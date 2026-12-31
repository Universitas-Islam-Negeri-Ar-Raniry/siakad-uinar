import { expect, test } from "bun:test";
import {
   bandingkanJadwal,
   petakanRuang,
   tanggalPertama,
   tanggalPertemuan,
   type KelasBerjadwal,
   type ReferensiJadwal,
   type SevimaJadwal,
} from "./jadwal-kuliah";

const referensi: ReferensiJadwal = {
   ruang: new Map([["R1", "ruang-1"]]),
   slot: new Map([
      ["07:45", "slot-1"],
      ["10:20", "slot-2"],
   ]),
   id_kuliah: "kuliah",
   id_praktikum: "praktikum",
};
const sevima = (ubah: Partial<SevimaJadwal> = {}): SevimaJadwal => ({
   id_kelas: 1,
   no_jadwal: 1,
   kode_mata_kuliah: "MK1",
   nama_kelas: "A",
   hari: "3",
   jam_mulai: "07:45",
   jam_selesai: "10:20",
   id_ruang: "R1",
   jenis_jadwal: "K",
   is_deleted: "0",
   ...ubah,
});
// 31 Agustus 2026 adalah Senin, jadi hari Rabu pertama 2 September.
const kelas = (ubah: Partial<KelasBerjadwal> = {}): KelasBerjadwal => ({
   id: "kelas-1",
   id_sevima: "1",
   tanggal_mulai: new Date("2026-08-31"),
   jumlah_pertemuan: 16,
   id_dosen: "dosen-1",
   lama: null,
   terkunci: false,
   ...ubah,
});
const pola = {
   tanggal: new Date("2026-09-02"),
   id_jam_mulai: "slot-1",
   id_jam_selesai: "slot-2",
   id_ruang_kuliah: "ruang-1",
   id_jenis_pertemuan: "kuliah",
};

test("tanggal pertemuan pertama jatuh pada harinya sejak kelas dimulai, lalu mingguan", () => {
   const senin = new Date("2026-08-31");
   expect(tanggalPertama(senin, 1)).toEqual(senin);
   expect(tanggalPertama(senin, 7)).toEqual(new Date("2026-09-06"));
   expect(tanggalPertama(new Date("2026-09-30"), 1)).toEqual(new Date("2026-10-05"));
   expect(tanggalPertemuan(pola.tanggal, 16)).toEqual(new Date("2026-12-16"));
});

test("jadwal yang belum ada disusun, yang sama dilewati, yang berbeda diganti", () => {
   const baru = { ...pola, id_kelas_kuliah: "kelas-1", id_kelas_kuliah_dosen_pengajar: "dosen-1", jumlah_pertemuan: 16 };
   expect(bandingkanJadwal([sevima()], [kelas()], referensi)).toEqual({ jadwal: [baru], tidakDikenal: [] });
   expect(bandingkanJadwal([sevima()], [kelas({ lama: { ...pola } })], referensi).jadwal).toEqual([]);

   const pindah = { ...pola, tanggal: new Date("2026-09-03") };
   expect(bandingkanJadwal([sevima()], [kelas({ lama: pindah })], referensi).jadwal).toEqual([baru]);
   expect(bandingkanJadwal([sevima()], [kelas({ lama: pindah, terkunci: true })], referensi).jadwal).toEqual([]);
});

test("kelas dengan dua jadwal memakai yang pertama, dan praktikum dibedakan", () => {
   const { jadwal } = bandingkanJadwal(
      [sevima({ no_jadwal: 2, hari: "5" }), sevima({ jenis_jadwal: "P" }), sevima({ no_jadwal: 0, is_deleted: "1" })],
      [kelas()],
      referensi,
   );
   expect(jadwal).toMatchObject([{ tanggal: pola.tanggal, id_jenis_pertemuan: "praktikum" }]);
});

test("jam dan ruang yang tidak dikenal dikosongkan, kelas tanpa dosen atau hari dilewati", () => {
   const data = [
      sevima({ jam_selesai: "12:50", id_ruang: "R9" }),
      sevima({ id_kelas: 2, nama_kelas: "B" }),
      sevima({ id_kelas: 3, nama_kelas: "C", hari: "" }),
   ];
   const { jadwal, tidakDikenal } = bandingkanJadwal(
      data,
      [kelas(), kelas({ id_sevima: "2", id_dosen: null }), kelas({ id_sevima: "3" })],
      referensi,
   );
   expect(jadwal).toMatchObject([{ id_jam_mulai: "slot-1", id_jam_selesai: null, id_ruang_kuliah: null }]);
   expect(tidakDikenal).toEqual(["jam 12:50", "ruang R9", "kelas MK1 B (belum ada dosen)", "kelas MK1 C (hari kosong)"]);
});

test("ruang yang belum ada ditambah, kecuali yang nonaktif", () => {
   const ruang = { nama_ruang: "Lab", lokasi_ruang: "FST", kuota_ruang: "40", is_aktif: "1", is_deleted: "0" };
   expect(
      petakanRuang(
         [
            { ...ruang, id_ruang: "R1" },
            { ...ruang, id_ruang: "R2", kuota_ruang: "" },
            { ...ruang, id_ruang: "R3", is_aktif: "0" },
         ],
         new Set(["R1"]),
      ),
   ).toEqual([{ kode: "R2", nama: "Lab", kapasitas: 0, keterangan: "FST" }]);
});
