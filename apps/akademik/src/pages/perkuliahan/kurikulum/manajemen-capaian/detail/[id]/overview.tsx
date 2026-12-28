import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { ManajemenCapaian } from "@/lib/types/manajemen_capaian";
import { joinNullable } from "@/lib/utils";

export default function Overview({ content }: { content: ManajemenCapaian }) {
   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Kode Prodi" value={content.program_studi.kode} />
                  <DetailItem
                     label="Program Studi"
                     value={joinNullable(content.program_studi.tingkat_pend.jenjang, content.program_studi.nama)}
                  />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Tahun Kurikulum" value={content.tahun_kurikulum.tahun} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
