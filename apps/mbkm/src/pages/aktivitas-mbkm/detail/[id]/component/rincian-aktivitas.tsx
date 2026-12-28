import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import { sanitizeRichText } from "@/lib/sanitize";
import type { AktivitasMbkm } from "@/lib/types/aktivitas_mbkm";
import { formatTanggalID } from "@/lib/utils";
import { decode } from "html-entities";

const formatTanggal = (value?: Date) => (value ? formatTanggalID(value, "dd MMMM yyyy") : undefined);

export default function RincianAktivitas({ content }: { content?: AktivitasMbkm }) {
   const deskripsi = content?.deskripsi ? decode(content.deskripsi) : undefined;
   const capaianDanMateri = sanitizeRichText(content?.capaian_dan_materi);

   return (
      <FieldSet className="mt-4">
         <FieldLegend>Rincian Aktivitas</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Tanggal Mulai" value={formatTanggal(content?.tanggal_mulai)} />
                  <DetailItem label="Tanggal Selesai" value={formatTanggal(content?.tanggal_selesai)} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Nomor SK" value={content?.nomor_sk} />
                  <DetailItem label="Tanggal SK" value={formatTanggal(content?.tanggal_sk)} />
               </DetailList>
            </div>
            <div className="row">
               <DetailList col="12">
                  <DetailItem
                     label="File Pendukung"
                     value={
                        content?.link_file_pendukung ? (
                           <a
                              href={content.link_file_pendukung}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary underline"
                           >
                              {content.file_pendukung || "Lihat file pendukung"}
                           </a>
                        ) : undefined
                     }
                  />
                  {/* Deskripsi berupa teks biasa (TextArea), sehingga ditampilkan apa adanya tanpa render HTML. */}
                  <DetailItem label="Deskripsi" value={deskripsi && <p className="whitespace-pre-line">{deskripsi}</p>} />
                  <DetailItem
                     label="Capaian dan Materi"
                     value={capaianDanMateri ? <div dangerouslySetInnerHTML={{ __html: capaianDanMateri }} /> : undefined}
                  />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
