import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { PerguruanTinggi } from "@/lib/types/perguruan_tinggi";
import { joinNullable } from "@/lib/utils";

export default function Pejabat({ content }: { content: PerguruanTinggi }) {
   return (
      <FieldSet className="mt-4">
         <FieldLegend>Pejabat</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Rektor" value={joinNullable(content?.nip_rektor, content?.nama_rektor)} />
                  <DetailItem label="Wakil Rektor 1" value={joinNullable(content?.nip_warek_1, content?.nama_warek_1)} />
                  <DetailItem label="Wakil Rektor 2" value={joinNullable(content?.nip_warek_2, content?.nama_warek_2)} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Wakil Rektor 3" value={joinNullable(content?.nip_warek_3, content?.nama_warek_3)} />
                  <DetailItem label="Wakil Rektor 4" value={joinNullable(content?.nip_warek_4, content?.nama_warek_4)} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
