/** Memetakan GetBiodataMahasiswa dari Feeder. `null` berarti nilai di SIAKAD dipertahankan. */

import { kode, nomor, tanggal, teks, type NilaiFeeder } from "./nilai-feeder";

export type FeederBiodata = Record<string, NilaiFeeder>;

const jenisKelamin = (nilai: NilaiFeeder) => (nilai === "L" || nilai === "P" ? nilai : null);

const penerimaKps = (nilai: NilaiFeeder) => {
   const isi = kode(nilai);

   return isi === 1 ? "IYA" : isi === 0 ? "TIDAK" : null;
};

const keMahasiswa = (item: FeederBiodata) => ({
   id_feeder: String(item.id_mahasiswa),
   nama_mahasiswa: teks(item.nama_mahasiswa, 100),
   jenis_kelamin: jenisKelamin(item.jenis_kelamin),
   tempat_lahir: teks(item.tempat_lahir, 32),
   tanggal_lahir: tanggal(item.tanggal_lahir),
   id_agama: kode(item.id_agama),
   nik: nomor(item.nik, 16),
   nisn: nomor(item.nisn, 10),
   npwp: nomor(item.npwp, 16),
   id_negara: nomor(item.id_negara, 2),
   jalan: teks(item.jalan, 100),
   dusun: teks(item.dusun, 60),
   rt: nomor(item.rt, 2),
   rw: nomor(item.rw, 2),
   kelurahan: teks(item.kelurahan, 60),
   kode_pos: kode(nomor(item.kode_pos, 5)),
   id_wilayah: nomor(item.id_wilayah, 8),
   id_jenis_tinggal: kode(item.id_jenis_tinggal),
   id_alat_transportasi: kode(item.id_alat_transportasi),
   telepon: nomor(item.telepon, 20),
   handphone: nomor(item.handphone, 20),
   email: nomor(item.email, 60),
   penerima_kps: penerimaKps(item.penerima_kps),
   nomor_kps: nomor(item.nomor_kps, 80),
   id_kebutuhan_khusus: kode(item.id_kebutuhan_khusus_mahasiswa),
});

const keOrangTua = (item: FeederBiodata, peran: "ayah" | "ibu" | "wali") => ({
   id_feeder: String(item.id_mahasiswa),
   nama: teks(item[peran === "ibu" ? "nama_ibu_kandung" : `nama_${peran}`], 100),
   nik: nomor(item[`nik_${peran}`], 16),
   tanggal_lahir: tanggal(item[`tanggal_lahir_${peran}`]),
   id_pendidikan: kode(item[`id_pendidikan_${peran}`]),
   id_pekerjaan: kode(item[`id_pekerjaan_${peran}`]),
   id_penghasilan: kode(item[`id_penghasilan_${peran}`]),
   id_kebutuhan_khusus: kode(item[`id_kebutuhan_khusus_${peran}`]),
});

export type BarisMahasiswa = ReturnType<typeof keMahasiswa>;
export type BarisOrangTua = ReturnType<typeof keOrangTua>;
export type BarisBiodata = { mahasiswa: BarisMahasiswa[]; ayah: BarisOrangTua[]; ibu: BarisOrangTua[]; wali: BarisOrangTua[] };

export const petakanBiodata = (daftar: FeederBiodata[]): BarisBiodata => {
   // Satu ID hanya boleh muncul sekali, karena ON CONFLICT menolak baris ganda dalam satu perintah.
   const unik = [...new Map(daftar.filter((item) => item.id_mahasiswa).map((item) => [item.id_mahasiswa, item])).values()];
   const orangTua = (peran: "ayah" | "ibu" | "wali") => unik.map((item) => keOrangTua(item, peran)).filter((item) => item.nama !== null);

   return { mahasiswa: unik.map(keMahasiswa), ayah: orangTua("ayah"), ibu: orangTua("ibu"), wali: orangTua("wali") };
};
