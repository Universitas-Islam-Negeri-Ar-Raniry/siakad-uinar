import { expect, test } from "bun:test";
import { Prisma } from "../../../../../generated/prisma/client";
import { kelengkapanSql } from "./repository";

// Berkas dari periode lama (pendaftar pindah periode) tidak boleh menambah berkas terisi; portal membatasi syarat ke periode pendaftar.
test("berkas terisi dihitung per periode pendaftar", () => {
   const teks = kelengkapanSql(Prisma.sql`TRUE`).sql.replace(/\s+/g, " ");
   expect(teks).toContain("bt.id_pendaftar = p.id AND bt.id_periode_pendaftaran = p.id_periode_pendaftaran");
});
