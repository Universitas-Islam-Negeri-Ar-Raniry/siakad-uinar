import { teks } from "./nilai-feeder";

export type BarisFeeder = Record<string, string | number | null>;

/** `id` dan `nama` adalah nama kolom di Feeder. `idTeks` untuk tabel yang ID-nya bukan angka. */
export const DAFTAR_REFERENSI = [
   { tabel: "agama", act: "GetAgama", id: "id_agama", nama: "nama_agama", idTeks: false },
   { tabel: "alat_transportasi", act: "GetAlatTransportasi", id: "id_alat_transportasi", nama: "nama_alat_transportasi", idTeks: false },
   { tabel: "jalur_masuk", act: "GetJalurMasuk", id: "id_jalur_masuk", nama: "nama_jalur_masuk", idTeks: false },
   {
      tabel: "jenis_aktivitas_mahasiswa",
      act: "GetJenisAktivitasMahasiswa",
      id: "id_jenis_aktivitas_mahasiswa",
      nama: "nama_jenis_aktivitas_mahasiswa",
      idTeks: false,
   },
   { tabel: "jenis_evaluasi", act: "GetJenisEvaluasi", id: "id_jenis_evaluasi", nama: "nama_jenis_evaluasi", idTeks: false },
   { tabel: "jenis_keluar", act: "GetJenisKeluar", id: "id_jenis_keluar", nama: "jenis_keluar", idTeks: true },
   { tabel: "jenis_pendaftaran", act: "GetJenisPendaftaran", id: "id_jenis_daftar", nama: "nama_jenis_daftar", idTeks: false },
   { tabel: "jenis_prestasi", act: "GetJenisPrestasi", id: "id_jenis_prestasi", nama: "nama_jenis_prestasi", idTeks: false },
   { tabel: "jenis_tinggal", act: "GetJenisTinggal", id: "id_jenis_tinggal", nama: "nama_jenis_tinggal", idTeks: false },
   { tabel: "jenjang_pend", act: "GetJenjangPendidikan", id: "id_jenjang_didik", nama: "nama_jenjang_didik", idTeks: false },
   { tabel: "negara", act: "GetNegara", id: "id_negara", nama: "nama_negara", idTeks: true },
   { tabel: "pekerjaan", act: "GetPekerjaan", id: "id_pekerjaan", nama: "nama_pekerjaan", idTeks: false },
   { tabel: "pembiayaan", act: "GetPembiayaan", id: "id_pembiayaan", nama: "nama_pembiayaan", idTeks: false },
   { tabel: "penghasilan", act: "GetPenghasilan", id: "id_penghasilan", nama: "nama_penghasilan", idTeks: false },
   { tabel: "status_mahasiswa", act: "GetStatusMahasiswa", id: "id_status_mahasiswa", nama: "nama_status_mahasiswa", idTeks: true },
   { tabel: "tingkat_prestasi", act: "GetTingkatPrestasi", id: "id_tingkat_prestasi", nama: "nama_tingkat_prestasi", idTeks: false },
   { tabel: "kebutuhan_khusus", act: "GetKebutuhanKhusus", id: "id_kebutuhan_khusus", nama: "nama_kebutuhan_khusus", idTeks: false },
] as const;

/** Merujuk negara, jadi negara harus sudah lengkap saat wilayah disimpan. */
export const SUMBER_WILAYAH = { tabel: "wilayah", act: "GetWilayah", id: "id_wilayah" } as const;

export type SumberReferensi = (typeof DAFTAR_REFERENSI)[number];
export type TabelReferensi = SumberReferensi["tabel"];
export type Referensi = { id: string | number; nama: string; untuk_kampus_merdeka?: boolean };
export type Wilayah = { id: string; nama: string; id_level_wilayah: number; id_negara: string | null; id_induk_wilayah: string | null };

const MAKS_NAMA = 255;

/** Nama boleh kosong: Feeder memakai penghasilan ID 0 tanpa nama untuk orang tua yang tidak mengisi penghasilan. */
export const petakanReferensi = (data: BarisFeeder[], { tabel, id: kolomId, nama: kolomNama, idTeks }: SumberReferensi): Referensi[] =>
   data.map((item) => {
      const kode = String(item[kolomId] ?? "").trim();
      const id = idTeks ? kode : Number(kode);
      if (!kode || (typeof id === "number" && !Number.isInteger(id)))
         throw new Error(`ID ${tabel} dari Feeder tidak sah: ${JSON.stringify(item)}`);

      return {
         id,
         nama: teks(item[kolomNama], MAKS_NAMA) ?? "",
         ...(tabel === "jenis_aktivitas_mahasiswa" && { untuk_kampus_merdeka: String(item.untuk_kampus_merdeka) === "1" }),
      };
   });

/** Dikelompokkan per level supaya induk selalu tersimpan sebelum anaknya. ID Feeder diakhiri spasi. */
export const petakanWilayah = (data: BarisFeeder[]): Wilayah[][] => {
   const semua = data.map((item) => {
      const id = String(item.id_wilayah ?? "").trim();
      const nama = teks(item.nama_wilayah, MAKS_NAMA);
      const id_level_wilayah = Number(item.id_level_wilayah ?? Number.NaN);
      if (!id || !nama || !Number.isInteger(id_level_wilayah)) throw new Error(`Wilayah Feeder tidak sah: ${JSON.stringify(item)}`);

      return {
         id,
         nama,
         id_level_wilayah,
         id_negara: String(item.id_negara ?? "").trim() || null,
         id_induk_wilayah: String(item.id_induk_wilayah ?? "").trim() || null,
      };
   });
   const level = new Map(semua.map((item) => [item.id, item.id_level_wilayah]));

   for (const { id, id_induk_wilayah, id_level_wilayah } of semua) {
      if (id_induk_wilayah && !((level.get(id_induk_wilayah) ?? Infinity) < id_level_wilayah)) {
         throw new Error(`Induk wilayah ${id} tidak sah: ${id_induk_wilayah}`);
      }
   }

   return [...new Set(level.values())].toSorted((a, b) => a - b).map((nilai) => semua.filter((item) => item.id_level_wilayah === nilai));
};
