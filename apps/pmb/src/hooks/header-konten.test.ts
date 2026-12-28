import { expect, test } from "bun:test";
import { headerKonten } from "./header-konten";

test("tanpa body tidak mengirim Content-Type (Fastify menolak JSON kosong)", () => {
   expect(headerKonten(undefined)).toEqual({});
   expect(headerKonten(null)).toEqual({});
});

test("body string JSON mengirim Content-Type application/json", () => {
   expect(headerKonten(JSON.stringify({ a: 1 }))).toEqual({ "Content-Type": "application/json" });
});

test("FormData dibiarkan browser yang mengatur Content-Type", () => {
   expect(headerKonten(new FormData())).toEqual({});
});
