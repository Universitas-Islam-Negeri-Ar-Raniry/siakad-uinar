import { afterEach, expect, test } from "bun:test";
import type { PengumumanPmb } from "@/lib/types";
import { makePeriode, makeProdi } from "@/test/factories";
import { getProdiById, getProdiList } from "./prodi";
import { getPeriodeById, getPeriodeList } from "./periode";
import { getPengumumanById, getPengumumanList } from "./pengumuman";

const fetchAsli = globalThis.fetch;
let requestedUrl = "";
afterEach(() => {
   globalThis.fetch = fetchAsli;
   requestedUrl = "";
});

function stubData(data: unknown, status = 200) {
   globalThis.fetch = Object.assign(
      async (input: RequestInfo | URL) => {
         requestedUrl = String(input);
         return new Response(JSON.stringify({ data }), { status });
      },
      { preconnect: fetchAsli.preconnect },
   );
}

test("getProdiList mengambil data dari endpoint publik", async () => {
   const prodi = makeProdi();
   stubData([prodi]);
   expect(await getProdiList()).toEqual([prodi]);
   expect(requestedUrl).toBe("/public/prodi");
});

test("getProdiById mengembalikan data endpoint atau null saat 404", async () => {
   const prodi = makeProdi();
   stubData(prodi);
   expect(await getProdiById(prodi.id)).toEqual(prodi);
   expect(requestedUrl).toBe(`/public/prodi/${prodi.id}`);

   stubData({}, 404);
   expect(await getProdiById("00000000-0000-4000-8000-999999999999")).toBeNull();
   expect(requestedUrl).toBe("/public/prodi/00000000-0000-4000-8000-999999999999");
});

test("getPeriodeList memakai data API dan mengecualikan periode tersembunyi", async () => {
   const aktif = makePeriode({ id: "aktif" });
   const nonaktif = makePeriode({ id: "nonaktif", status: "nonaktif" });
   const klaim = makePeriode({ id: "klaim", khusus_klaim: true });
   stubData([aktif, nonaktif, klaim]);
   expect(await getPeriodeList()).toEqual([aktif]);
   expect(requestedUrl).toBe("/public/periode");
});

test("getPeriodeById tidak menampilkan periode nonaktif dari API", async () => {
   stubData(makePeriode({ status: "nonaktif" }));
   expect(await getPeriodeById("p1")).toBeNull();
});

test("getPengumumanList mengambil dan mengurutkan respons API dari tanggal terbaru", async () => {
   const list: PengumumanPmb[] = [
      { id: "lama", judul: "Lama", ringkasan: "", isi: "", tanggal: "2026-12-01" },
      { id: "baru", judul: "Baru", ringkasan: "", isi: "", tanggal: "2026-12-20" },
   ];
   stubData(list);
   expect((await getPengumumanList()).map((item) => item.id)).toEqual(["baru", "lama"]);
   expect(requestedUrl).toBe("/public/pengumuman");
});

test("getPengumumanList mempertahankan daftar kosong dari API", async () => {
   stubData([]);
   expect(await getPengumumanList()).toEqual([]);
   expect(requestedUrl).toBe("/public/pengumuman");
});

test("getPengumumanById mengembalikan null saat API menjawab 404", async () => {
   stubData({}, 404);
   expect(await getPengumumanById("pengumuman-tidak-ada")).toBeNull();
   expect(requestedUrl).toBe("/public/pengumuman/pengumuman-tidak-ada");
});
