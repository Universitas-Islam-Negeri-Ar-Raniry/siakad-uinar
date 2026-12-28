import { describe, expect, test } from "bun:test";
import { tentukanSumber } from "./sumber";

describe("tentukanSumber", () => {
   test("akun portal -> PORTAL", () => {
      expect(tentukanSumber({ id_auth_user: "x" })).toBe("PORTAL");
   });

   test("tanpa akun portal -> ADMIN", () => {
      expect(tentukanSumber({})).toBe("ADMIN");
   });
});

test("sumber IMPORT -> IMPORT", () => {
   expect(tentukanSumber({ sumber: "IMPORT", id_auth_user: "x" })).toBe("IMPORT");
});
