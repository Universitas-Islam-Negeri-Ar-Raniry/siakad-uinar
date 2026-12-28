import { expect, test } from "bun:test";
import type { PrismaClient } from "../../../../generated/prisma/client";
import { antrekanEmail } from "./outbox";

test("outbox stores notification payload with deduplication and scheduled availability", async () => {
   const calls: unknown[] = [];
   const db = {
      pmb_email_outbox: {
         createMany: async (args: unknown) => {
            calls.push(args);
            return { count: 1 };
         },
      },
   } as unknown as PrismaClient;
   const availableAt = new Date("2030-01-01T00:00:00.000Z");

   await antrekanEmail(
      db,
      [
         {
            jenis: "pembayaran_formulir_dikonfirmasi",
            id_pendaftar: "8bf2f46b-45d0-4b13-95f5-cc755d86cf8b",
            event_key: "pembayaran-formulir:test",
         },
      ],
      availableAt,
   );

   expect(calls).toEqual([
      {
         data: [
            {
               event_key: "pembayaran-formulir:test",
               event_type: "pembayaran_formulir_dikonfirmasi",
               payload: { id_pendaftar: "8bf2f46b-45d0-4b13-95f5-cc755d86cf8b" },
               available_at: availableAt,
            },
         ],
         skipDuplicates: true,
      },
   ]);
});

test("outbox skips empty event batches", async () => {
   const db = {
      pmb_email_outbox: {
         createMany: async () => {
            throw new Error("createMany should not run for an empty batch.");
         },
      },
   } as unknown as PrismaClient;

   await expect(antrekanEmail(db, [])).resolves.toBeUndefined();
});
