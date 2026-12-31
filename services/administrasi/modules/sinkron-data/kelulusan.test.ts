import { expect, test } from "bun:test";
import { kunciNama, petakanLulusan, rentangSemester, susunPeriodeYudisium, type SevimaKelulusan } from "./kelulusan";

const sevima = (ubah: Partial<SevimaKelulusan> = {}): SevimaKelulusan => ({
   nim: "1",
   nama_periode_yudisium: "Gelombang II 2026",
   id_periode_wisuda: "20252",
   nama_wisuda: "Gelombang II Tahun 2026",
   id_status_mahasiswa: "L",
   nomor_sk_yudisium: "SK-1",
   tanggal_sk_yudisium: "2026-03-31",
   tanggal_keluar: "2026-03-31",
   nomor_ijazah: "B-1",
   pin: "123",
   tanggal_ijazah: null,
   tanggal_ambil_ijazah: "",
   nomor_transkrip: " ",
   tanggal_transkrip: null,
   ipk_lulusan: "3.75",
   nama_predikat: "Pujian",
   jumlah_undangan: "1",
   is_setuju_ikut_wisuda: "1",
   is_valid_ikut_wisuda: "1",
   is_hadir_wisuda: "0",
   is_deleted: "0",
   ...ubah,
});

test("nomor ijazah dan pin dipisah, isi kosong menjadi null, dan IPK 0 dianggap kosong", () => {
   const [satu, dua] = petakanLulusan([sevima(), sevima({ nim: "2", ipk_lulusan: "0.00", nama_wisuda: null })], 20252);

   expect(satu).toMatchObject({
      nomor_ijazah: "B-1",
      pin: "123",
      tanggal_keluar: new Date("2026-03-31"),
      tanggal_ijazah: null,
      tanggal_ambil_ijazah: null,
      nomor_transkrip: null,
      ipk: 3.75,
      wisuda: { id_periode: 20252, setuju: true, valid: true, hadir: false, jumlah_undangan: 1 },
   });
   expect(dua).toMatchObject({ ipk: null, wisuda: null });
});

test("pendaftar yang masih aktif dan data terhapus dilewati", () => {
   expect(petakanLulusan([sevima({ id_status_mahasiswa: "A" }), sevima({ nim: "2", is_deleted: "1" })], 20252)).toEqual([]);
});

test("rentang pendaftaran memakai tanggal SK paling awal dan akhir, atau semester bila tidak ada SK", () => {
   const lulusan = petakanLulusan(
      [
         sevima(),
         sevima({ nim: "2", tanggal_sk_yudisium: "2026-02-10", nama_periode_yudisium: "gelombang  II 2026" }),
         sevima({ nim: "3", tanggal_sk_yudisium: null, nama_periode_yudisium: "20252" }),
      ],
      20252,
   );

   expect(susunPeriodeYudisium(lulusan, 20252)).toEqual([
      { nama: "Gelombang II 2026", awal: new Date("2026-02-10"), akhir: new Date("2026-03-31") },
      { nama: "20252", awal: new Date("2026-02-01"), akhir: new Date("2026-08-31") },
   ]);
   expect(rentangSemester(20251)).toEqual({ awal: new Date("2025-09-01"), akhir: new Date("2026-01-31") });
   expect(kunciNama(" A  b ")).toBe("a b");
});
