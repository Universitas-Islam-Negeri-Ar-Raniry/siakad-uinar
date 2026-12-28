import { QueryClient } from "@tanstack/react-query";
import { expect, test } from "bun:test";
import { invalidasiSetelahVerifikasiFoto } from "./invalidasi-foto";

test("verifikasi foto menandai detail pendaftar basi (kunci /pendaftar/:id) dan daftar /pendaftar", async () => {
   const qc = new QueryClient();
   const detail = ["/pendaftar/abc", "", undefined];
   const daftar = ["/pendaftar", "page=0", undefined];
   const lain = ["/pendaftar/xyz", "", undefined];
   for (const key of [detail, daftar, lain]) qc.setQueryData(key, { data: {} });

   await invalidasiSetelahVerifikasiFoto(qc, "abc");

   expect(qc.getQueryState(detail)?.isInvalidated).toBe(true);
   expect(qc.getQueryState(daftar)?.isInvalidated).toBe(true);
   expect(qc.getQueryState(lain)?.isInvalidated).toBe(false);
});
