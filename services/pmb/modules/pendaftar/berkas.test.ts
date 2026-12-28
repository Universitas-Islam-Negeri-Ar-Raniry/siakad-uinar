import { describe, expect, test } from "bun:test";
import { KODE_SYARAT_ADMINISTRASI, KODE_SYARAT_DAFTAR_ULANG, whereSyaratAdministrasi, whereSyaratJenis } from "./berkas";

describe("whereSyaratJenis", () => {
   test("syarat jenis tertentu pada periode pendaftar", () =>
      expect(whereSyaratJenis("p1", "DFU")).toEqual({
         jenis_syarat_seleksi: { kode: "DFU" },
         periode_pendaftaran: { pendaftar: { some: { id: "p1" } } },
      }));
   test("kode jenis syarat", () => {
      expect(KODE_SYARAT_ADMINISTRASI).toBe("ADM");
      expect(KODE_SYARAT_DAFTAR_ULANG).toBe("DFU");
   });
   test("administrasi tetap sama", () => expect(whereSyaratAdministrasi("p1")).toEqual(whereSyaratJenis("p1", "ADM")));
});
