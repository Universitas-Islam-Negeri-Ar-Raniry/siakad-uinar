import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { Fakultas } from "@/lib/types/fakultas";
import { joinNullable } from "@/lib/utils";

export default function Pejabat({ content }: { content: Fakultas }) {
   return (
      <FieldSet className="mt-4">
         <FieldLegend>Pejabat Fakultas</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Dekan" value={joinNullable(content.dekan?.dekan, content.dekan?.nama_dekan)} />
                  <DetailItem label="Wakil Dekan 1" value={joinNullable(content.dekan?.wakil_dekan_1, content.dekan?.nama_wakil_dekan_1)} />
                  <DetailItem label="Wakil Dekan 2" value={joinNullable(content.dekan?.wakil_dekan_2, content.dekan?.nama_wakil_dekan_2)} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Wakil Dekan 3" value={joinNullable(content.dekan?.wakil_dekan_3, content.dekan?.nama_wakil_dekan_3)} />
                  <DetailItem label="Wakil Dekan 4" value={joinNullable(content.dekan?.wakil_dekan_4, content.dekan?.nama_wakil_dekan_4)} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
