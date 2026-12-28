import { expect, test } from "bun:test";
import { HttpError } from "@/lib/api/fetcher";
import { shouldRetry } from "./query-client";

test("4xx tidak di-retry", () => expect(shouldRetry(0, new HttpError(404, "x"))).toBe(false));
test("5xx di-retry sampai 3 kali", () => {
   expect(shouldRetry(2, new HttpError(500, "x"))).toBe(true);
   expect(shouldRetry(3, new HttpError(500, "x"))).toBe(false);
});
test("error jaringan di-retry", () => expect(shouldRetry(0, new TypeError("Failed to fetch"))).toBe(true));
