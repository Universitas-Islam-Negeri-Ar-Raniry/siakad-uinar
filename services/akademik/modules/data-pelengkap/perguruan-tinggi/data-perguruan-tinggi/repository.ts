import { PrismaClient } from "../../../../../../generated/prisma/client";
import { perguruan_tinggiUncheckedCreateInput } from "../../../../../../generated/prisma/models";
import { PerguruanTinggiPayload } from "../../../../../types/perguruan_tinggi";
import { DateHelper } from "../../../../common/date";

export type PerguruanTinggiUpsertPayload = Omit<perguruan_tinggiUncheckedCreateInput, "id" | "create_at" | "update_at">;

export const getDetailRepository = async (prisma: PrismaClient, id: string) => {
   return await prisma.perguruan_tinggi.findUnique({
      where: { id },
      select: {
         id: true,
         kode: true,
         nama: true,
         nama_en: true,
         nama_singkat: true,
         id_jenis_perguruan_tinggi: true,
         id_lembaga_naungan: true,
         id_periode_berdiri: true,
         nomor_sk_pendirian: true,
         tanggal_sk_pendirian: true,
         nip_rektor: true,
         nama_rektor: true,
         nip_warek_1: true,
         nama_warek_1: true,
         nip_warek_2: true,
         nama_warek_2: true,
         nip_warek_3: true,
         nama_warek_3: true,
         nip_warek_4: true,
         nama_warek_4: true,
         lembaga_akreditasi: true,
         id_akreditasi: true,
         nilai_akreditasi: true,
         nomor_sk_akreditasi: true,
         tanggal_sk_akreditasi: true,
         tanggal_berlaku_akreditasi: true,
         tanggal_berakhir_akreditasi: true,
         sertifikat_akreditasi: true,
         link_sertifikat_akreditasi: true,
         visi: true,
         misi: true,
         alamat: true,
         telepon: true,
         email: true,
         alamat_website: true,
         fax: true,
         jenis_perguruan_tinggi: {
            select: { nama: true },
         },
         lembaga_naungan: {
            select: { nama: true },
         },
         periode: {
            select: { nama: true },
         },
         akreditasi: {
            select: { nama: true },
         },
      },
   });
};

export const upsertRepository = async (prisma: PrismaClient, id: string, payload: PerguruanTinggiUpsertPayload) => {
   return await prisma.perguruan_tinggi.upsert({
      where: { id },
      create: { id, ...payload, create_at: DateHelper.now() },
      update: { ...payload, update_at: DateHelper.now() },
      select: { id: true },
   });
};

export const getFormOptionsRepository = async (prisma: PrismaClient) => {
   const queries = {
      akreditasi: prisma.akreditasi.findMany({
         orderBy: { nama: "asc" },
      }),
      jenis_perguruan_tinggi: prisma.jenis_perguruan_tinggi.findMany({
         orderBy: {
            nama: "asc",
         },
      }),
      lembaga_naungan: prisma.lembaga_naungan.findMany({
         orderBy: {
            nama: "asc",
         },
      }),
      periode: prisma.periode
         .findMany({
            orderBy: { id_periode: "desc" },
            select: {
               id_periode: true,
               nama: true,
            },
         })
         .then((items) => items.filter((e) => !String(e.id_periode).endsWith("3"))),
   };

   const entries = await Promise.all(
      Object.entries(queries).map(async ([key, promise]) => {
         const result = await promise;
         return [key, result] as const;
      }),
   );

   return Object.fromEntries(entries);
};

export const uploadSertifikatRepository = async (prisma: PrismaClient, id: string, payload: Partial<PerguruanTinggiPayload>) => {
   return await prisma.perguruan_tinggi.update({
      where: { id },
      data: {
         ...payload,
      },
   });
};
