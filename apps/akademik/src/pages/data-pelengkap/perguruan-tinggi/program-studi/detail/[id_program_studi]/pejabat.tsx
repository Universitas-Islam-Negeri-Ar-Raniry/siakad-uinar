import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { ProgramStudi } from "@/lib/types/program_studi";
import { joinNullable } from "@/lib/utils";

export default function Pejabat({ content }: { content: ProgramStudi }) {
   return (
      <FieldSet className="mt-4">
         <FieldLegend>Pejabat Program Studi</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem
                     label="Ketua Prodi"
                     value={joinNullable(content.pejabat_program_studi?.ketua, content.pejabat_program_studi?.nama_ketua)}
                  />
               </DetailList>
               <DetailList col="6">
                  <DetailItem
                     label="Sekretaris Prodi"
                     value={joinNullable(content.pejabat_program_studi?.sekretaris, content.pejabat_program_studi?.nama_sekretaris)}
                  />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
