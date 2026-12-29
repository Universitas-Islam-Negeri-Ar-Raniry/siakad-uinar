import { describe, expect, test } from "bun:test";
import { langkahSumbu } from "./utils";

describe("langkahSumbu", () => {
   test("paling banyak sepuluh langkah", () => {
      expect([0, 7, 14, 60, 100, 473].map(langkahSumbu)).toEqual([1, 1, 2, 10, 10, 50]);
   });
});
