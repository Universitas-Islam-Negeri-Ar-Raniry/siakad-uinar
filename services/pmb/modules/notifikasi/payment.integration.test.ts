import { expect, mock, test } from "bun:test";
import type { FastifyReply, FastifyRequest } from "fastify";
import type { PrismaClient } from "../../../../generated/prisma/client";

mock.module("../../helpers/redis/cache", () => ({
   forgetByPattern: async () => 0,
   forgetByRequest: async () => 0,
   remember: async ({ callback }: { callback: () => Promise<unknown> }) => callback(),
}));

const { tandaiLunasFormulirService } = await import("../pendaftar/tagihan");

test("payment confirmation writes its email event in the same transaction", async () => {
   const writes: string[] = [];
   const outboxCalls: unknown[] = [];
   const transaction = {
      $queryRaw: async () => [{ id: "bill-id", lunas_pada: null }],
      tagihan_pendaftar: {
         update: async () => {
            writes.push("bill");
         },
      },
      pendaftar: {
         update: async () => {
            writes.push("applicant");
         },
      },
      pmb_email_outbox: {
         createMany: async (args: unknown) => {
            writes.push("outbox");
            outboxCalls.push(args);
            return { count: 1 };
         },
      },
   };
   const prisma = {
      $transaction: async (run: (tx: typeof transaction) => Promise<unknown>) => {
         writes.push("begin");
         const result = await run(transaction);
         writes.push("commit");
         return result;
      },
   } as unknown as PrismaClient;
   const request = {
      params: { id_pendaftar: "8bf2f46b-45d0-4b13-95f5-cc755d86cf8b" },
      user: { preferred_username: "panitia" },
   } as unknown as FastifyRequest;
   const reply = { send: (body: unknown) => body } as unknown as FastifyReply;

   await tandaiLunasFormulirService(prisma, request, reply);

   expect(writes).toEqual(["begin", "bill", "applicant", "outbox", "commit"]);
   expect(outboxCalls).toHaveLength(1);
   expect(outboxCalls[0]).toMatchObject({
      data: [
         {
            event_type: "pembayaran_formulir_dikonfirmasi",
            payload: { id_pendaftar: "8bf2f46b-45d0-4b13-95f5-cc755d86cf8b" },
         },
      ],
      skipDuplicates: true,
   });
});
