import { describe, expect, test } from "bun:test";
import { buatPenghitungAkmFeeder } from "./akm-feeder";

const klienUji = (jawab: (filter: string) => string | Promise<string>) => {
   const filter: string[] = [];
   const minta = async <T>(_act: string, params: { filter?: string }) => {
      filter.push(params.filter ?? "");
      return (await jawab(params.filter ?? "")) as T;
   };
   return { filter, klien: { minta } };
};

describe("buatPenghitungAkmFeeder", () => {
   test("menghitung tiap prodi pada periode yang diminta", async () => {
      const { klien, filter } = klienUji((isi) => (isi.includes("'a'") ? "12" : "0"));
      const hasil = await buatPenghitungAkmFeeder(klien)(20252, ["a", "b"]);

      expect([...hasil]).toEqual([
         ["a", 12],
         ["b", 0],
      ]);
      expect(filter).toEqual(["id_semester='20252' and id_prodi='a'", "id_semester='20252' and id_prodi='b'"]);
   });

   test("memakai hasil tersimpan sampai sepuluh menit", async () => {
      const { klien, filter } = klienUji(() => "1");
      let waktu = 0;
      const hitung = buatPenghitungAkmFeeder(klien, () => waktu);

      await Promise.all([hitung(20252, ["a"]), hitung(20252, ["a"])]);
      expect(filter).toHaveLength(1);
      await hitung(20251, ["a"]);
      expect(filter).toHaveLength(2);
      waktu = 10 * 60_000;
      await hitung(20252, ["a"]);
      expect(filter).toHaveLength(3);
   });

   test("kegagalan tidak disimpan", async () => {
      let gagal = true;
      const { klien } = klienUji(() => (gagal ? Promise.reject(new Error("mati")) : "5"));
      const hitung = buatPenghitungAkmFeeder(klien);

      expect(hitung(20252, ["a"])).rejects.toThrow("mati");
      await Bun.sleep(0);
      gagal = false;
      expect((await hitung(20252, ["a"])).get("a")).toBe(5);
   });

   test("jawaban yang bukan angka dianggap gagal", () => {
      const { klien } = klienUji(() => "galat");
      expect(buatPenghitungAkmFeeder(klien)(20252, ["a"])).rejects.toThrow("bukan angka");
   });
});
