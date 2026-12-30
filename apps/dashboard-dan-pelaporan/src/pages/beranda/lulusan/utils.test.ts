import { expect, test } from "bun:test";
import { persenDari } from "./utils";

test("persenDari", () => {
   expect([persenDari(2458, 4101), persenDari(0, 0), persenDari(5, 5)]).toEqual([59.94, 0, 100]);
});
