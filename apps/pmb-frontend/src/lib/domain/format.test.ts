import { expect, test } from "bun:test";
import { formatTanggal, formatTarif } from "./format";

test("formatTarif", () => expect(formatTarif(350000)).toBe("Rp350.000"));
test("formatTarif null", () => expect(formatTarif(null)).toBe("Biaya belum ditetapkan"));
test("formatTanggal", () => {
   expect(formatTanggal("2026-07-10")).toBe("10 Juli 2026");
   expect(formatTanggal("2026-07-10T00:00:00.000Z")).toBe("10 Juli 2026");
});
