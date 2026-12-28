import { describe, expect, test } from "bun:test";
import { toPengumumanPublik } from "./service";

describe("public/pengumuman", () => {
   test("memetakan tanggal terbit ke format YYYY-MM-DD", () => {
      const data = toPengumumanPublik({
         id: "00000000-0000-4000-8000-000000000901",
         judul: "Pendaftaran dibuka",
         ringkasan: "Ringkasan",
         isi: "Isi lengkap",
         tanggal_terbit: new Date("2026-12-21T00:00:00.000Z"),
         status: "TERBIT",
         create_at: new Date("2026-12-21T00:00:00.000Z"),
         update_at: new Date("2026-12-21T00:00:00.000Z"),
      });

      expect(data).toEqual({
         id: "00000000-0000-4000-8000-000000000901",
         judul: "Pendaftaran dibuka",
         ringkasan: "Ringkasan",
         isi: "Isi lengkap",
         tanggal: "2026-12-21",
      });
   });
});
