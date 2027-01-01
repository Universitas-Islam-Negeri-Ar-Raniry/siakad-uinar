import type { PrismaClient } from "../../../../../../generated/prisma/client";
import type { LampiranSyaratUjianTaPayload } from "../../../../../types/lampiran_syarat_ujian_ta";
import { DateHelper } from "../../../../common/date";
import type { HasilKeputusan } from "./aturan";

type KunciLampiran = { id_tugas_akhir: string; id_syarat_tugas_akhir: string; file_name: string };

/** `file_name` ikut dicocokkan agar berkas yang baru diganti tidak disahkan tanpa dilihat. Mengembalikan jumlah baris yang berubah. */
export const putuskanLampiranRepository = async (
   prisma: PrismaClient,
   { id_tugas_akhir, id_syarat_tugas_akhir, file_name }: KunciLampiran,
   { nilai, catatan }: HasilKeputusan,
   dibatalkan: boolean,
   user_modified?: string,
): Promise<number> => {
   const { count } = await prisma.lampiran_syarat_ujian_ta.updateMany({
      where: { id_tugas_akhir, id_syarat_tugas_akhir, file_name },
      data: {
         is_valid: nilai,
         catatan,
         tanggal_validasi: dibatalkan ? null : new Date(DateHelper.today()),
         user_modified,
         update_at: DateHelper.now(),
      },
   });

   return count;
};

/** Berkas pengganti selalu kembali menunggu diperiksa. */
export const simpanLampiranRepository = async (prisma: PrismaClient, payload: LampiranSyaratUjianTaPayload) => {
   const { id_tugas_akhir, id_syarat_tugas_akhir } = payload;

   return await prisma.lampiran_syarat_ujian_ta.upsert({
      where: { id_tugas_akhir_id_syarat_tugas_akhir: { id_tugas_akhir, id_syarat_tugas_akhir } },
      create: { ...payload, create_at: DateHelper.now() },
      update: { ...payload, is_valid: "TIDAK", tanggal_validasi: null, catatan: null, update_at: DateHelper.now() },
   });
};

/** Null bila tugas akhir tidak ada atau syaratnya milik aturan lain. */
export const getSyaratMilikTugasAkhirRepository = async (prisma: PrismaClient, id_tugas_akhir: string, id: string) => {
   const tugasAkhir = await prisma.tugas_akhir.findUnique({
      where: { id: id_tugas_akhir },
      select: { id_aturan_tugas_akhir: true },
   });

   if (!tugasAkhir) return null;

   return await prisma.syarat_tugas_akhir.findFirst({
      where: { id, tahap_aturan_tugas_akhir: { id_aturan_tugas_akhir: tugasAkhir.id_aturan_tugas_akhir } },
      select: { id: true },
   });
};

/** Tahap bersyarat dari aturan yang melekat pada tugas akhir, bukan aturan terbaru. */
export const getSyaratTugasAkhirRepository = async (prisma: PrismaClient, id_tugas_akhir: string) => {
   const tugasAkhir = await prisma.tugas_akhir.findUnique({
      where: { id: id_tugas_akhir },
      select: {
         aturan_tugas_akhir: {
            select: {
               id: true,
               level: true,
               tahap_aturan_tugas_akhir: {
                  orderBy: { urutan: "asc" },
                  where: { syarat_tugas_akhir: { some: { aktif: "IYA" } } },
                  select: {
                     id: true,
                     apakah_ujian: true,
                     urutan: true,
                     tahap_tugas_akhir: {
                        select: {
                           id: true,
                           nama: true,
                        },
                     },
                     syarat_tugas_akhir: {
                        where: { aktif: "IYA" },
                        select: {
                           id: true,
                           keterangan: true,
                           upload_berkas: true,
                           jumlah_dokumen: true,
                           referensi_tugas_akhir: {
                              select: {
                                 nama: true,
                              },
                           },
                        },
                     },
                  },
               },
            },
         },
      },
   });

   return tugasAkhir?.aturan_tugas_akhir ?? null;
};

/** Mengembalikan jumlah baris yang berubah. */
export const putuskanBimbinganRepository = async (
   prisma: PrismaClient,
   id: string,
   { nilai, catatan }: HasilKeputusan,
   user_modified?: string,
): Promise<number> => {
   const { count } = await prisma.konsultasi_bimbingan_ta.updateMany({
      where: { id },
      data: { disetujui: nilai, catatan, user_modified, update_at: DateHelper.now() },
   });

   return count;
};
