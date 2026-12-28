/** Memetakan GetListRiwayatPendidikanMahasiswa dari Feeder. `null` berarti nilai di SIAKAD dipertahankan. */

import { kode, tanggal, teks, type NilaiFeeder } from "./nilai-feeder";

export type FeederRiwayat = Record<string, NilaiFeeder>;

/** `prodi` memetakan ID prodi Feeder ke ID prodi SIAKAD. */
export type Referensi = { prodi: Map<string, string>; periode: Set<number> };

/** Berbeda dari `teks`: angka 0 adalah nilai, misalnya mahasiswa yang tidak membayar biaya masuk. */
const angka = (nilai: NilaiFeeder, maks: number) => {
   const isi = String(nilai ?? "").trim();
   if (!/^\d+(\.\d+)?$/.test(isi)) return null;

   return Number(isi) <= maks ? Number(isi) : null;
};

const petakanSatu = (item: FeederRiwayat, { prodi, periode }: Referensi) => {
   const id_registrasi = teks(item.id_registrasi_mahasiswa, 36);
   const id_feeder = teks(item.id_mahasiswa, 36);
   const id_perguruan_tinggi = teks(item.id_perguruan_tinggi, 36);
   const nim = teks(item.nim, 50);
   const id_prodi = prodi.get(String(item.id_prodi));
   const id_periode_masuk = kode(item.id_periode_masuk);

   if (!id_registrasi || !id_feeder || !id_perguruan_tinggi || !nim || !id_prodi || !id_periode_masuk) return null;
   if (!periode.has(id_periode_masuk)) return null;

   return {
      id_registrasi,
      id_feeder,
      nama_mahasiswa: teks(item.nama_mahasiswa, 100),
      nim,
      id_prodi,
      id_periode_masuk,
      // Periode = tahun + semester (20171), angkatan = tahunnya saja.
      angkatan: Math.floor(id_periode_masuk / 10),
      tanggal_daftar: tanggal(item.tanggal_daftar),
      id_perguruan_tinggi,
      id_jenis_pendaftaran: kode(item.id_jenis_daftar),
      id_jalur_masuk: kode(item.id_jalur_daftar),
      id_pembiayaan: kode(item.id_pembiayaan),
      biaya_masuk: angka(item.biaya_masuk, Number.MAX_SAFE_INTEGER),
      sks_diakui: angka(item.sks_diakui, 999),
      id_perguruan_tinggi_asal: teks(item.id_perguruan_tinggi_asal, 36),
      id_prodi_asal: teks(item.id_prodi_asal, 36),
      sudah_keluar: String(item.id_jenis_keluar ?? "").trim() !== "",
   };
};

export type BarisRiwayat = NonNullable<ReturnType<typeof petakanSatu>>;

/** Riwayat tanpa prodi, periode, atau NIM yang dikenal dilewati, karena kolomnya wajib diisi. */
export const petakanRiwayat = (daftar: FeederRiwayat[], referensi: Referensi): BarisRiwayat[] => {
   const registrasi = new Set<string>();
   const nim = new Set<string>();

   return daftar.flatMap((item) => {
      const baris = petakanSatu(item, referensi);
      // NIM dan ID registrasi unik di database; satu baris ganda akan menggagalkan seluruh halaman.
      if (!baris || registrasi.has(baris.id_registrasi) || nim.has(baris.nim)) return [];
      registrasi.add(baris.id_registrasi);
      nim.add(baris.nim);

      return [baris];
   });
};
