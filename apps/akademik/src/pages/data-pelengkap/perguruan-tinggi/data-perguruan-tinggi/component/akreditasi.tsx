import { Button } from "@/components/ui/button";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { PerguruanTinggi } from "@/lib/types/perguruan_tinggi";
import { formatTanggalID } from "@/lib/utils";
import { Link } from "react-router-dom";

export default function Akreditasi({ content }: { content: PerguruanTinggi }) {
   return (
      <FieldSet className="mt-4">
         <FieldLegend>Akreditasi</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Lembaga Akreditasi" value={content?.lembaga_akreditasi} />
                  <DetailItem label="Peringkat Akreditasi" value={content?.akreditasi?.nama} />
                  <DetailItem label="Nilai Akreditasi" value={content?.nilai_akreditasi} />
                  <DetailItem label="No. SK Akreditasi" value={content?.nomor_sk_akreditasi} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Tanggal SK Akreditasi" value={formatTanggalID(content?.tanggal_sk_akreditasi)} />
                  <DetailItem label="Tanggal Berlaku Akreditasi" value={formatTanggalID(content?.tanggal_berlaku_akreditasi)} />
                  <DetailItem label="Tanggal Berakhir Akreditasi" value={formatTanggalID(content?.tanggal_berakhir_akreditasi)} />
                  <DetailItem
                     label="File Sertifikat Akreditasi"
                     value={
                        <Button variant="link" asChild className="m-0 p-0 h-5">
                           <Link target="_blank" to={String(content?.link_sertifikat_akreditasi)}>
                              {content?.sertifikat_akreditasi}
                           </Link>
                        </Button>
                     }
                  />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
