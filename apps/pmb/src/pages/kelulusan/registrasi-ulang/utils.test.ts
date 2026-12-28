import { describe, expect, test } from "bun:test";
import { bisaDitandaiLunas, tahapanDaftarUlang, type RegistrasiUlangDetail, defaultParams, labelStatusBaris, opsiJenisProgram, opsiProdi, paramsRingkasan, pesanHasilLunas, type FormOptions, type RegistrasiUlangRow } from "./utils";

const opsi: FormOptions = {
   periode_pendaftaran: [
      {
         id: "p1",
         id_periode: 20261,
         tanggal_mulai: "2026-01-01",
         periode: { nama: "2026/2027 Ganjil" },
         gelombang: { nama: "Gelombang 1" },
         jalur_pendaftaran: { nama: "SNBP" },
         id_program_studi: [2],
         id_jenis_program: ["j2"],
      },
   ],
   jenis_program: [
      { id: "j1", nama: "IPA" },
      { id: "j2", nama: "IPS" },
   ],
   program_studi: [
      { id: 1, nama: "Hukum", jenjang: "S1" },
      { id: 2, nama: "Informatika", jenjang: "S1" },
   ],
};

const baris = (status: RegistrasiUlangRow["status"], aktif = true): RegistrasiUlangRow => ({
   id: "x",
   kode_pendaftar: "K",
   nama_mahasiswa: "N",
   nik: "1",
   aktif,
   handphone: null,
   telepon: null,
   email: null,
   periode_pendaftaran: { periode: null, gelombang: null, jalur_pendaftaran: null, tanggal_awal_daftar_ulang: "2026-12-01", tanggal_akhir_daftar_ulang: "2026-12-31" },
   fase: "DIBUKA",
   jenis_program: null,
   prodi_diterima: null,
   daftar_ulang: null,
   status,
   nim_dibatalkan: false,
});

describe("opsi jenis program dan prodi", () => {
   test("dengan periode: hanya milik periode itu", () => {
      expect(opsiJenisProgram(opsi, "p1")).toEqual([{ value: "j2", label: "IPS" }]);
      expect(opsiProdi(opsi, "p1")).toEqual([{ value: "2", label: "S1 Informatika" }]);
   });
   test("periode tak dikenal: kosong", () => {
      expect(opsiJenisProgram(opsi, "zz")).toEqual([]);
      expect(opsiProdi(opsi, "zz")).toEqual([]);
   });
   test("tanpa periode: semua", () => {
      expect(opsiJenisProgram(opsi, "").map((o) => o.value)).toEqual(["j1", "j2"]);
      expect(opsiProdi(opsi, "").map((o) => o.value)).toEqual(["1", "2"]);
   });
});

test("paramsRingkasan membuang status dan search", () =>
   expect(paramsRingkasan({ ...defaultParams, status: "LUNAS", search: "x", id_program_studi: "3" })).toEqual({
      id_periode_pendaftaran: "",
      id_jenis_program: "",
      id_program_studi: "3",
   }));

describe("bisaDitandaiLunas", () => {
   test("menunggu + aktif", () => expect(bisaDitandaiLunas(baris("MENUNGGU_PEMBAYARAN"))).toBe(true));
   test("lunas", () => expect(bisaDitandaiLunas(baris("LUNAS"))).toBe(false));
   test("belum", () => expect(bisaDitandaiLunas(baris("BELUM"))).toBe(false));
   test("menunggu + nonaktif", () => expect(bisaDitandaiLunas(baris("MENUNGGU_PEMBAYARAN", false))).toBe(false));
});

describe("pesanHasilLunas", () => {
   const dua = [
      { kode: "A", nim: "1" },
      { kode: "B", nim: "2" },
   ];
   test("pesan server apa adanya", () =>
      expect(pesanHasilLunas({ lunas: dua, gagal: [] }, "2 ditandai lunas, 0 sudah lunas sebelumnya.")).toBe("2 ditandai lunas, 0 sudah lunas sebelumnya."));
   test("ada yang gagal", () =>
      expect(pesanHasilLunas({ lunas: dua, gagal: [{ kode: "C", pesan: "x" }] }, "2 ditandai lunas, 0 sudah lunas sebelumnya.")).toBe(
         "2 ditandai lunas, 0 sudah lunas sebelumnya. 1 gagal.",
      ));
   test("tanpa pesan server", () => expect(pesanHasilLunas({ lunas: dua, gagal: [] })).toBe("2 ditandai lunas."));
});

describe("labelStatusBaris", () => {
   test("lunas dengan NIM dibatalkan", () => expect(labelStatusBaris({ status: "LUNAS", nim_dibatalkan: true })).toBe("NIM dibatalkan"));
   test("lunas biasa", () => expect(labelStatusBaris({ status: "LUNAS", nim_dibatalkan: false })).toBe("Lunas"));
});

describe("tahapanDaftarUlang", () => {
   const du = { dikonfirmasi_pada: "2026-12-10T03:00:00Z", lunas_pada: null, lunas_oleh: null, catatan_pembayaran: null, nim: null };
   const detail = (r: Partial<RegistrasiUlangDetail>): RegistrasiUlangDetail => ({
      ...baris("BELUM"),
      prodi_diterima: { id: "00000000-0000-0000-0000-000000000001", nama: "Hukum", jenjang: "S1" },
      foto_diperbarui: null,
      pembatalan_nim: null,
      ...r,
   });
   const status = (d: RegistrasiUlangDetail) => tahapanDaftarUlang(d).map((t) => t.status);

   test("urutan dan label tetap", () =>
      expect(tahapanDaftarUlang(detail({})).map((t) => [t.kunci, t.label])).toEqual([
         ["diterima", "Diterima"],
         ["konfirmasi", "Konfirmasi daftar ulang"],
         ["lunas", "Pembayaran lunas"],
         ["nim", "NIM terbit"],
      ]));

   test("belum daftar ulang", () => {
      const t = tahapanDaftarUlang(detail({}));
      expect(status(detail({}))).toEqual(["selesai", "menunggu", "menunggu", "menunggu"]);
      expect(t[0].keterangan).toBe("S1 Hukum");
   });

   test("menunggu pembayaran", () => {
      const t = tahapanDaftarUlang(detail({ status: "MENUNGGU_PEMBAYARAN", daftar_ulang: du }));
      expect(t.map((x) => x.status)).toEqual(["selesai", "selesai", "menunggu", "menunggu"]);
      expect(t[1].waktu).toBe("2026-12-10T03:00:00Z");
   });

   test("lunas: NIM jadi keterangan", () => {
      const lunas = { ...du, lunas_pada: "2026-12-12T03:00:00Z", lunas_oleh: "admin", catatan_pembayaran: "BSI", nim: "260106001" };
      const t = tahapanDaftarUlang(detail({ status: "LUNAS", daftar_ulang: lunas }));
      expect(t.map((x) => x.status)).toEqual(["selesai", "selesai", "selesai", "selesai"]);
      expect(t[2]).toMatchObject({ waktu: "2026-12-12T03:00:00Z", keterangan: "BSI" });
      expect(t[3]).toMatchObject({ waktu: "2026-12-12T03:00:00Z", keterangan: "260106001" });
   });

   test("NIM dibatalkan: tahap NIM batal dengan alasan", () => {
      const t = tahapanDaftarUlang(
         detail({
            status: "LUNAS",
            nim_dibatalkan: true,
            daftar_ulang: { ...du, lunas_pada: "2026-12-12T03:00:00Z" },
            pembatalan_nim: { nim: "260106002", alasan: "Mengundurkan diri", dibatalkan_pada: "2026-12-14T03:00:00Z", dibatalkan_oleh: "admin" },
         }),
      );
      expect(t[3]).toEqual({
         kunci: "nim",
         label: "NIM dibatalkan",
         status: "batal",
         waktu: "2026-12-14T03:00:00Z",
         keterangan: "260106002 · Mengundurkan diri",
      });
   });
});
