import { describe, expect, test } from "bun:test";
import { defaultParams, paramsRingkasan, persenLengkap, teksBerkas, teksPilihan, type KelengkapanRow } from "./utils";

const baris = (item: Partial<KelengkapanRow["item"]>): KelengkapanRow => ({
   id: "x",
   kode_pendaftar: "001",
   nama_mahasiswa: "Ani",
   handphone: null,
   telepon: null,
   email: "ani@contoh.id",
   sudah_dihubungi: "TIDAK",
   finalisasi_data: "TIDAK",
   periode_pendaftaran: { periode: null, gelombang: null, jalur_pendaftaran: null },
   jenis_program: null,
   status: "BELUM_LENGKAP",
   item: {
      bayar: true,
      foto: true,
      ayah: true,
      ibu: true,
      pendidikan: true,
      berkas: { terisi: 2, wajib: 2 },
      pilihan: { jumlah: 2, wajib: 2 },
      ...item,
   },
   kurang: [],
});

describe("teks", () => {
   test("berkas tanpa syarat wajib", () => expect(teksBerkas({ terisi: 0, wajib: 0 })).toBe("Tanpa syarat"));
   test("berkas terisi dari wajib", () => expect(teksBerkas({ terisi: 3, wajib: 5 })).toBe("3/5"));
   test("pilihan jalur nasional", () => expect(teksPilihan({ jumlah: 0, wajib: null })).toBe("—"));
   test("pilihan jumlah dari wajib", () => expect(teksPilihan({ jumlah: 1, wajib: 2 })).toBe("1/2"));
});

describe("persenLengkap", () => {
   test("5 dari 7 item", () => expect(persenLengkap(baris({ foto: false, berkas: { terisi: 1, wajib: 2 } }))).toBe(71));
   test("jalur nasional: pilihan tidak dihitung", () => expect(persenLengkap(baris({ pilihan: { jumlah: 0, wajib: null } }))).toBe(100));
});

test("paramsRingkasan hanya cakupan", () =>
   expect(paramsRingkasan({ ...defaultParams, id_periode_pendaftaran: "p", status: "BELUM_LENGKAP", kurang: "foto", search: "a" })).toEqual({
      id_periode_pendaftaran: "p",
      id_jenis_program: "",
   }));
