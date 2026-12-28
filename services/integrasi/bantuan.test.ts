import { buatKunci } from "../lib/api-kunci";
import { buatAplikasi } from "./aplikasi";

/** Alat bantu pengujian modul: aplikasi dengan rute asli, key valid, dan model Prisma tiruan. */
export const siapkanModul = async (izin: string[], model: Record<string, unknown>) => {
   const { kunci, awalan, hash } = buatKunci();
   const prisma = {
      api_kunci: {
         findUnique: async () => ({
            id: "k",
            awalan,
            hash,
            dicabut_pada: null,
            kedaluwarsa_pada: "2099-01-01T00:00:00.000Z",
            api_klien: { id: "a", nama: "Uji", izin, batas_per_menit: 1000, aktif: "IYA" },
         }),
         updateMany: async () => ({ count: 1 }),
      },
      api_log_akses: { create: async () => ({ id: "l" }) },
      ...model,
   };
   const app = await buatAplikasi({ prisma: prisma as never, produksi: true });

   return (url: string, badan?: object) =>
      app.inject({ method: badan ? "POST" : "GET", url, headers: { "x-api-key": kunci }, ...(badan && { payload: badan }) });
};
