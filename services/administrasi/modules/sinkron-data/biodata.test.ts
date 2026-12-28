import { expect, test } from "bun:test";
import { petakanBiodata, type FeederBiodata } from "./biodata";

const ID = "3f0f6a52-0f0e-4a0b-9d38-0d7a3c1f6b11";
const feeder = (ubahan: FeederBiodata = {}): FeederBiodata => ({ id_mahasiswa: ID, nama_mahasiswa: "Contoh", ...ubahan });
const satu = (ubahan: FeederBiodata = {}) => petakanBiodata([feeder(ubahan)]);

test("nilai kosong, strip, dan angka nol dari Feeder tidak menimpa data SIAKAD", () => {
   const [baris] = satu({ jalan: "  ", dusun: null, nisn: "0", npwp: "-", kode_pos: "00000", telepon: undefined }).mahasiswa;

   expect(baris).toMatchObject({ jalan: null, dusun: null, nisn: null, npwp: null, kode_pos: null, telepon: null });
});

test("kode referensi 0 adalah nilai sah, baik berupa angka maupun teks", () => {
   const hasil = satu({ id_kebutuhan_khusus_mahasiswa: 0, id_agama: "1", nama_ayah: "Ayah", id_pendidikan_ayah: "0" });

   expect(hasil.mahasiswa[0]).toMatchObject({ id_kebutuhan_khusus: 0, id_agama: 1 });
   expect(hasil.ayah[0].id_pendidikan).toBe(0);
});

test("tanggal DD-MM-YYYY menjadi YYYY-MM-DD, tanggal mustahil diabaikan", () => {
   const tanggal = (nilai: string) => satu({ tanggal_lahir: nilai }).mahasiswa[0].tanggal_lahir;

   expect(tanggal("05-11-2003")).toBe("2003-11-05");
   expect(tanggal("31-02-2003")).toBeNull();
   expect(tanggal("00-00-0000")).toBeNull();
   expect(tanggal("01-01-0001")).toBeNull();
});

test("nilai yang tidak muat atau tidak sah tidak menggagalkan mahasiswa", () => {
   const [baris] = satu({ jalan: "x".repeat(150), rt: "012", nik: "1".repeat(17), jenis_kelamin: "*", kode_pos: "23abc" }).mahasiswa;

   expect(baris.jalan).toHaveLength(100);
   expect(baris).toMatchObject({ rt: null, nik: null, jenis_kelamin: null, kode_pos: null });
});

test("penerima KPS dipetakan, nilai asing diabaikan", () => {
   expect(satu({ penerima_kps: "1" }).mahasiswa[0].penerima_kps).toBe("IYA");
   expect(satu({ penerima_kps: 0 }).mahasiswa[0].penerima_kps).toBe("TIDAK");
   expect(satu({ penerima_kps: null }).mahasiswa[0].penerima_kps).toBeNull();
});

test("orang tua dan wali tanpa nama tidak disimpan", () => {
   const hasil = satu({ nama_ayah: "Ayah", nama_ibu_kandung: " ", nama_wali: null, id_pendidikan_wali: 6 });

   expect(hasil.ayah).toHaveLength(1);
   expect(hasil.ibu).toHaveLength(0);
   expect(hasil.wali).toHaveLength(0);
});

test("baris ganda hanya dipakai sekali", () => {
   expect(petakanBiodata([feeder(), feeder({ nama_mahasiswa: "Terbaru" })]).mahasiswa.map((item) => item.nama_mahasiswa)).toEqual(["Terbaru"]);
});
