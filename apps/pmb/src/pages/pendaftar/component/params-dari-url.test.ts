import { expect, test } from "bun:test";
import { paramsDariUrl } from "./params-dari-url";

test("isi filter dari query string, abaikan key asing", () =>
   expect(paramsDariUrl("?id_periode_pendaftaran=abc&status_verifikasi_berkas=PERLU_VERIFIKASI&x=1")).toEqual({
      search: "",
      id_periode_pendaftaran: "abc",
      id_jenis_program: "",
      id_periode: "",
      id_gelombang: "",
      id_jalur_pendaftaran: "",
      aktif: "",
      finalisasi_data: "",
      status_bayar_formulir: "",
      status_verifikasi_berkas: "PERLU_VERIFIKASI",
   }));

test("query kosong = defaultParams", () =>
   expect(paramsDariUrl("")).toEqual({
      search: "",
      id_periode_pendaftaran: "",
      id_jenis_program: "",
      id_periode: "",
      id_gelombang: "",
      id_jalur_pendaftaran: "",
      aktif: "",
      finalisasi_data: "",
      status_bayar_formulir: "",
      status_verifikasi_berkas: "",
   }));

test("isi filter lingkup beranda dari query string", () =>
   expect(paramsDariUrl("?id_periode=20261&id_gelombang=g")).toMatchObject({
      id_periode: "20261",
      id_gelombang: "g",
      id_jalur_pendaftaran: "",
   }));

test("isi filter status bayar formulir dari query string", () =>
   expect(paramsDariUrl("?status_bayar_formulir=IYA")).toMatchObject({ status_bayar_formulir: "IYA", aktif: "" }));
