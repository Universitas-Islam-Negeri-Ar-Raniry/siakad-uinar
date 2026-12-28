import { PrismaPg } from "@prisma/adapter-pg";
import "dotenv/config";
import { PrismaClient } from "../../../../generated/prisma/client";

/**
 * Client terpisah tanpa extension normalizeDecimal di prisma/prisma.ts: extension itu mengubah
 * Date menjadi string, sedangkan Better Auth membandingkan expires_at sebagai Date.
 */
export const prismaAuth = new PrismaClient({
   adapter: new PrismaPg({
      connectionString: `${process.env.DATABASE_URL}`,
      max: Number(process.env.DB_POOL_MAX_AUTH ?? 3),
      connectionTimeoutMillis: Number(process.env.DB_POOL_CONNECTION_TIMEOUT_MS ?? 15000),
   }),
   log: ["warn", "error"],
});
