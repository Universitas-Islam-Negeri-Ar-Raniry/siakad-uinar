import type { PrismaClient } from "../../../../../../generated/prisma/client";
import type { LampiranSyaratUjianTaPayload } from "../../../../../types/lampiran_syarat_ujian_ta";
import { DateHelper } from "../../../../helpers/date";

/** Null bila tugas akhir tidak ada atau milik mahasiswa lain. */
export const getSyaratUjianRepository = async (prisma: PrismaClient, nim: string, id_tugas_akhir: string) => {
   return await prisma.tugas_akhir.findFirst({
      where: { id: id_tugas_akhir, riwayat_pendidikan: { nim } },
      select: {
         status: true,
         id_tahap_aturan_tugas_akhir: true,
         aturan_tugas_akhir: {
            select: {
               // Tahap tanpa syarat ikut diambil karena urutannya menentukan tahap mana yang terbuka.
               tahap_aturan_tugas_akhir: {
                  orderBy: { urutan: "asc" },
                  select: {
                     id: true,
                     tahap_tugas_akhir: { select: { nama: true } },
                     syarat_tugas_akhir: {
                        where: { aktif: "IYA", upload_berkas: "IYA" },
                        orderBy: [{ create_at: "asc" }, { id: "asc" }],
                        select: {
                           id: true,
                           keterangan: true,
                           referensi_tugas_akhir: { select: { nama: true } },
                        },
                     },
                  },
               },
            },
         },
         lampiran_syarat_ujian_ta: {
            select: {
               id_syarat_tugas_akhir: true,
               is_valid: true,
               catatan: true,
               file_name: true,
               view_link: true,
               download_link: true,
            },
         },
      },
   });
};

export type SyaratUjianTugasAkhir = NonNullable<Awaited<ReturnType<typeof getSyaratUjianRepository>>>;

type Kunci = Pick<LampiranSyaratUjianTaPayload, "id_tugas_akhir" | "id_syarat_tugas_akhir">;
type Berkas = Pick<LampiranSyaratUjianTaPayload, "file_name" | "view_link" | "download_link" | "user_modified">;

/** False bila lampiran berubah sejak diperiksa: sudah dinyatakan valid, atau diganti dari tempat lain. */
export const simpanUnggahanRepository = async (
   prisma: PrismaClient,
   kunci: Kunci,
   lama: { file_name: string | null } | undefined,
   berkas: Berkas,
): Promise<boolean> => {
   const waktu = DateHelper.now();

   if (!lama) {
      const { count } = await prisma.lampiran_syarat_ujian_ta.createMany({
         data: [{ ...kunci, ...berkas, is_valid: "TIDAK", create_at: waktu }],
         skipDuplicates: true,
      });

      return count > 0;
   }

   const { count } = await prisma.lampiran_syarat_ujian_ta.updateMany({
      // `not` saja melewatkan baris yang is_valid-nya kosong.
      where: { ...kunci, file_name: lama.file_name, OR: [{ is_valid: null }, { is_valid: { not: "IYA" } }] },
      data: { ...berkas, is_valid: "TIDAK", tanggal_validasi: null, catatan: null, update_at: waktu },
   });

   return count > 0;
};
