import { afterEach, expect, test } from "bun:test";
import { fetchData, HttpError } from "./fetcher";

const fetchAsli = globalThis.fetch;
afterEach(() => {
   globalThis.fetch = fetchAsli;
});

function stubFetch(status: number, body: unknown = {}) {
   globalThis.fetch = Object.assign(async () => new Response(JSON.stringify(body), { status }), { preconnect: fetchAsli.preconnect });
}

test("API 404 dengan nullOn404 → null", async () => {
   stubFetch(404);
   expect(await fetchData({ path: "/public/prodi/999", nullOn404: true })).toBeNull();
});

test("API 404 tanpa nullOn404 → HttpError 404", async () => {
   stubFetch(404);
   const err = await fetchData({ path: "/x" }).catch((e) => e);
   expect(err).toBeInstanceOf(HttpError);
   if (!(err instanceof HttpError)) throw err;
   expect(err.status).toBe(404);
});

test("API 500 tetap error walau nullOn404", async () => {
   stubFetch(500);
   expect(fetchData({ path: "/x", nullOn404: true })).rejects.toBeInstanceOf(HttpError);
});

test("API 200 → json.data", async () => {
   stubFetch(200, { data: [1, 2] });
   expect(await fetchData<number[]>({ path: "/x" })).toEqual([1, 2]);
});

test("API 200 dengan envelope rusak menghasilkan HttpError 502", async () => {
   stubFetch(200, { result: [1, 2] });
   const err = await fetchData({ path: "/x" }).catch((e) => e);
   expect(err).toBeInstanceOf(HttpError);
   if (!(err instanceof HttpError)) throw err;
   expect(err.status).toBe(502);
});

test("API 200 memeriksa bentuk payload endpoint", async () => {
   stubFetch(200, { data: {} });
   expect(fetchData<number[]>({ path: "/x", validateData: Array.isArray })).rejects.toMatchObject({ status: 502 });
});
