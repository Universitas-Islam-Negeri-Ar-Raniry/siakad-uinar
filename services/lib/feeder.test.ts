import { afterEach, beforeEach, expect, test } from "bun:test";
import { buatKlienFeeder, FeederLoginError } from "./feeder";

const fetchAsli = globalThis.fetch;
let permintaan: Record<string, unknown>[];

const jawab = (daftar: unknown[]) => {
   globalThis.fetch = (async (_url: string, init: RequestInit) => {
      permintaan.push(JSON.parse(String(init.body)));
      return Response.json(daftar.shift());
   }) as unknown as typeof fetch;
};

beforeEach(() => {
   permintaan = [];
   process.env.FEEDER_BASE_URL = "http://feeder.uji";
   process.env.FEEDER_USERNAME = "u";
   process.env.FEEDER_PASSWORD = "p";
});

afterEach(() => {
   globalThis.fetch = fetchAsli;
});

const token = (isi: string) => ({ error_code: 0, error_desc: "", data: { token: isi } });
const sinyal = new AbortController().signal;

test("token dipakai ulang antarpermintaan", async () => {
   jawab([token("a"), { error_code: 0, data: [1] }, { error_code: 0, data: [2] }]);
   const klien = buatKlienFeeder();

   expect(await klien.minta<number[]>("X", {}, sinyal)).toEqual([1]);
   expect(await klien.minta<number[]>("X", {}, sinyal)).toEqual([2]);
   expect(permintaan.map((item) => item.act)).toEqual(["GetToken", "X", "X"]);
});

test("token kedaluwarsa diperbarui sekali lalu permintaan diulang", async () => {
   jawab([token("a"), { error_code: 100, error_desc: "Invalid Token" }, token("b"), { error_code: 0, data: ["ok"] }]);

   expect(await buatKlienFeeder().minta<string[]>("X", {}, sinyal)).toEqual(["ok"]);
   expect(permintaan.at(-1)?.token).toBe("b");
});

test("login yang ditolak dibedakan dari gangguan biasa", async () => {
   jawab([{ error_code: 12, error_desc: "Username atau password salah" }]);

   expect(buatKlienFeeder().minta("X", {}, sinyal)).rejects.toBeInstanceOf(FeederLoginError);
});

test("akun Feeder yang belum diatur langsung ditolak", async () => {
   delete process.env.FEEDER_PASSWORD;

   expect(buatKlienFeeder().minta("X", {}, sinyal)).rejects.toBeInstanceOf(FeederLoginError);
});
