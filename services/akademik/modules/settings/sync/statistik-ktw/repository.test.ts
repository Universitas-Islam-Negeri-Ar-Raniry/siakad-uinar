import { expect, test } from "bun:test";
import type { PrismaClient } from "../../../../../../generated/prisma/client";
import { syncStatistikKtwRepository } from "./repository";

test("jumlah cuti dan non aktif tersimpan dari kolom hasil query", async () => {
   const tersimpan: { create: Record<string, unknown>; update: Record<string, unknown> }[] = [];
   let sql = "";
   const prisma = {
      $queryRaw: async (query: { sql: string }) => {
         sql = query.sql;
         return [{ angkatan: 2024, id_jenjang_pend: "j", id_fakultas: "f", id_program_studi: "p", total_mahasiswa: 10n, cuti: 2n, non_aktif: 3n }];
      },
      $transaction: async (operasi: unknown[]) => operasi,
      statistik_ktw: { upsert: (data: (typeof tersimpan)[number]) => tersimpan.push(data) },
   } as unknown as PrismaClient;

   await syncStatistikKtwRepository(prisma, "admin");

   expect(sql).toContain("AS cuti");
   expect(sql).toContain("AS non_aktif");
   expect(tersimpan[0].create).toMatchObject({ total_mahasiswa: 10, cuti: 2, non_aktif: 3 });
   expect(tersimpan[0].update).toMatchObject({ cuti: 2, non_aktif: 3 });
});
