import { expect, test } from "bun:test";
import { batasHapus, bersihkanLogAkses, startBersihkanLogAksesWorker } from "./bersihkan-log-akses.worker";

const kini = new Date("2026-12-25T00:00:00Z");

test("menghapus catatan yang lebih tua dari 90 hari", async () => {
   const panggilan: unknown[] = [];
   const prisma = { api_log_akses: { deleteMany: async (args: unknown) => (panggilan.push(args), { count: 3 }) } };

   expect(batasHapus(kini).toISOString()).toBe("2026-09-26T00:00:00.000Z");
   expect(await bersihkanLogAkses(prisma as never, kini)).toBe(3);
   expect(panggilan).toEqual([{ where: { waktu: { lt: batasHapus(kini) } } }]);
});

test("kegagalan pembersihan dicatat dan tidak menghentikan worker", async () => {
   const galat: unknown[] = [];
   const prisma = {
      api_log_akses: {
         deleteMany: async () => {
            throw new Error("db mati");
         },
      },
   };

   await startBersihkanLogAksesWorker(prisma as never, { info: () => {}, error: (...args: unknown[]) => galat.push(args) } as never);
   expect(galat).toHaveLength(1);
});
