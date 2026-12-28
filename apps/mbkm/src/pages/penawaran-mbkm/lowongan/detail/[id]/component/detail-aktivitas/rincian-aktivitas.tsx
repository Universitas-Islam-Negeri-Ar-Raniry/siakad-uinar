import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import { sanitizeRichText } from "@/lib/sanitize";
import type { LowonganMbkm } from "@/lib/types/lowongan_mbkm";
import { formatTanggalID } from "@/lib/utils";

const formatTanggal = (value?: Date) => (value ? formatTanggalID(value, "dd MMMM yyyy") : undefined);

export default function RincianAktivitas({ content }: { content?: LowonganMbkm }) {
   const kuota = Number(content?.kuota ?? 0);
   const sisaKuota = Number(content?.sisa_kuota ?? kuota);

   return (
      <FieldSet>
         <FieldLegend>Rincian Aktivitas</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Tanggal Mulai" value={formatTanggal(content?.tanggal_mulai)} />
                  <DetailItem label="Tanggal Selesai" value={formatTanggal(content?.tanggal_selesai)} />
                  <DetailItem label="Durasi Aktivitas" value={content?.durasi_aktivitas} />
                  <DetailItem label="Awal Pendaftaran" value={formatTanggal(content?.tanggal_awal_pendaftaran)} />
                  <DetailItem label="Akhir Pendaftaran" value={formatTanggal(content?.tanggal_akhir_pendaftaran)} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Kuota" value={String(kuota)} />
                  <DetailItem label="Pendaftar" value={String(kuota - sisaKuota)} />
                  <DetailItem label="Sisa Kuota" value={String(sisaKuota)} />
                  <DetailItem label="Nomor SK" value={content?.nomor_sk} />
                  <DetailItem label="Tanggal SK" value={formatTanggal(content?.tanggal_sk)} />
               </DetailList>
            </div>
            <div className="row">
               <DetailList col="12">
                  <DetailItem
                     label="Deskripsi"
                     value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.deskripsi) }} />}
                  />
                  <DetailItem
                     label="Capaian dan Materi"
                     value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.capaian_dan_materi) }} />}
                  />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
