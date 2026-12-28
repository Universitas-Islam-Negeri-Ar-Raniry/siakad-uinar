import type { FastifyPluginAsync, FastifyReply, FastifyRequest } from "fastify";
import { queryLingkup, responseTab } from "./schema";
import { getFilterOptionsService, getTabService, type NamaTab, type TabFn } from "./service";
import { getFunnelBulanan } from "./tab/funnel-bulanan";
import { getInfoGrafik } from "./tab/info-grafik";
import { getInfoGrafikAsal } from "./tab/info-grafik-asal";
import { getMahasiswa } from "./tab/mahasiswa";
import { getKuesioner } from "./tab/kuesioner";
import { getOrangTua } from "./tab/orang-tua";
import { getPerguruanTinggi } from "./tab/perguruan-tinggi";
import { getSekolah } from "./tab/sekolah";
import { getSeleksi } from "./tab/seleksi";
import { getWilayah } from "./tab/wilayah";
import { getStatistik } from "./tab/statistik";
import { getStatistikTren } from "./tab/statistik-tren";

/** Peta tab → fungsi query; `query` = properti querystring khusus tab (digabung dengan `queryLingkup`). */
const TAB: Partial<Record<NamaTab, { fn: TabFn; query?: Record<string, object> }>> = {
   statistik: { fn: getStatistik },
   "statistik-tren": {
      fn: getStatistikTren,
      query: {
         frekuensi: { type: "string", enum: ["harian", "mingguan", "bulanan"], default: "bulanan" },
         perhitungan: { type: "string", enum: ["jumlah", "kumulatif"], default: "jumlah" },
      },
   },
   "info-grafik": { fn: getInfoGrafik },
   "info-grafik-asal": {
      fn: getInfoGrafikAsal,
      query: {
         jenis: { type: "string", enum: ["provinsi", "kab_kota", "sekolah"], default: "kab_kota" },
         jumlah: { type: "integer", enum: [3, 5, 10], default: 3 },
         id_provinsi: {
            anyOf: [
               { type: "string", maxLength: 8 },
               { type: "string", maxLength: 0 },
            ],
         },
         id_kab_kota: {
            anyOf: [
               { type: "string", maxLength: 8 },
               { type: "string", maxLength: 0 },
            ],
         },
      },
   },
   "funnel-bulanan": { fn: getFunnelBulanan },
   mahasiswa: { fn: getMahasiswa },
   wilayah: {
      fn: getWilayah,
      query: {
         id_provinsi: {
            anyOf: [
               { type: "string", maxLength: 8 },
               { type: "string", maxLength: 0 },
            ],
         },
      },
   },
   sekolah: { fn: getSekolah },
   "perguruan-tinggi": { fn: getPerguruanTinggi },
   seleksi: { fn: getSeleksi },
   kuesioner: { fn: getKuesioner },
   "orang-tua": { fn: getOrangTua, query: { jenis: { type: "string", enum: ["ayah", "ibu", "wali"], default: "ayah" } } },
};

export const dashboardController: FastifyPluginAsync = async (fastify) => {
   const { prisma } = fastify;

   fastify.get(
      "/filter-options",
      { schema: { tags: ["Dashboard"], response: { 200: responseTab } } },
      async (request: FastifyRequest, reply: FastifyReply) => await getFilterOptionsService(prisma, request, reply),
   );

   for (const [nama, { fn, query }] of Object.entries(TAB)) {
      fastify.get(
         `/${nama}`,
         {
            schema: {
               tags: ["Dashboard"],
               querystring: { ...queryLingkup, properties: { ...queryLingkup.properties, ...query } },
               response: { 200: responseTab },
            },
         },
         getTabService(prisma, fn),
      );
   }
};
