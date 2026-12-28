import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { TahunKurikulum } from "@/lib/types/tahun_kurikulum";
import { formatTanggalID } from "@/lib/utils";

export default function Overview({ content }: { content: TahunKurikulum }) {
   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Tahun Kurikulum" value={content.tahun} />
                  <DetailItem label="Keterangan" value={content.keterangan} />
                  <DetailItem label="Mulai Berlaku" value={content.periode?.nama} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Tanggal Awal" value={formatTanggalID(content.tanggal_awal)} />
                  <DetailItem label="Tanggal Akhir" value={formatTanggalID(content.tanggal_akhir)} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
