import { expect, test } from "bun:test";
import { petakanRiwayat, type FeederRiwayat } from "./riwayat-pendidikan";

const PRODI = "fc3e2cfc-657d-43b9-be71-8a16f4dbfe25";
const referensi = { prodi: new Map([[PRODI, "prodi-siakad"]]), periode: new Set([20171]) };

/** Diambil dari docs/feeder/response.GetListRiwayatPendidikanMahasiswa.json. */
const feeder = (ubahan: FeederRiwayat = {}): FeederRiwayat => ({
   id_registrasi_mahasiswa: "107bf032-ba99-4a6f-9408-90280f5fb59c",
   id_mahasiswa: "ed5acdac-e87e-4d90-b2ac-1d0da6a81663",
   nim: "170801090",
   nama_mahasiswa: "DEKI SURIADI",
   id_jenis_daftar: "1",
   id_jalur_daftar: "4",
   id_periode_masuk: "20171",
   id_jenis_keluar: "1",
   id_perguruan_tinggi: "395e7c45-e1ce-488c-a18c-002b72a84071",
   id_prodi: PRODI,
   sks_diakui: null,
   id_perguruan_tinggi_asal: null,
   id_prodi_asal: null,
   tanggal_daftar: "11-07-2017",
   id_pembiayaan: null,
   biaya_masuk: null,
   ...ubahan,
});
const petakan = (...ubahan: FeederRiwayat[]) => petakanRiwayat(ubahan.map(feeder), referensi);

test("riwayat Feeder dipetakan ke kolom SIAKAD", () => {
   expect(petakan({})).toEqual([
      {
         id_registrasi: "107bf032-ba99-4a6f-9408-90280f5fb59c",
         id_feeder: "ed5acdac-e87e-4d90-b2ac-1d0da6a81663",
         nama_mahasiswa: "DEKI SURIADI",
         nim: "170801090",
         id_prodi: "prodi-siakad",
         id_periode_masuk: 20171,
         angkatan: 2017,
         tanggal_daftar: "2017-07-11",
         id_perguruan_tinggi: "395e7c45-e1ce-488c-a18c-002b72a84071",
         id_jenis_pendaftaran: 1,
         id_jalur_masuk: 4,
         id_pembiayaan: null,
         biaya_masuk: null,
         sks_diakui: null,
         id_perguruan_tinggi_asal: null,
         id_prodi_asal: null,
         sudah_keluar: true,
      },
   ]);
   expect(petakan({ id_jenis_keluar: null })[0].sudah_keluar).toBe(false);
   expect(petakan({ id_jenis_keluar: " " })[0].sudah_keluar).toBe(false);
   expect(petakan({ id_jenis_keluar: "0" })[0].sudah_keluar).toBe(true);
   expect(petakan({ id_jenis_keluar: "Z" })[0].sudah_keluar).toBe(true);
});

test("biaya dan SKS nol adalah nilai, kosong bukan", () => {
   expect(petakan({ biaya_masuk: "0", sks_diakui: "0" })[0]).toMatchObject({ biaya_masuk: 0, sks_diakui: 0 });
   expect(petakan({ biaya_masuk: "200000", sks_diakui: "144" })[0]).toMatchObject({ biaya_masuk: 200000, sks_diakui: 144 });
   expect(petakan({ biaya_masuk: " ", sks_diakui: "1000" })[0]).toMatchObject({ biaya_masuk: null, sks_diakui: null });
});

test("riwayat yang tidak bisa disimpan dilewati", () => {
   expect(petakan({ id_prodi: "lain" })).toEqual([]);
   expect(petakan({ id_periode_masuk: "19991" })).toEqual([]);
   expect(petakan({ nim: " " })).toEqual([]);
   expect(petakan({ id_mahasiswa: null })).toEqual([]);
   expect(petakan({ id_registrasi_mahasiswa: null })).toEqual([]);
});

test("ID registrasi atau NIM ganda hanya dipakai sekali", () => {
   expect(petakan({}, { nim: "2" })).toHaveLength(1);
   expect(petakan({}, { id_registrasi_mahasiswa: "lain" }).map((item) => item.id_registrasi)).toEqual([
      "107bf032-ba99-4a6f-9408-90280f5fb59c",
   ]);
});

test("satu mahasiswa boleh punya dua riwayat", () => {
   expect(petakan({}, { id_registrasi_mahasiswa: "lain", nim: "2" })).toHaveLength(2);
});
