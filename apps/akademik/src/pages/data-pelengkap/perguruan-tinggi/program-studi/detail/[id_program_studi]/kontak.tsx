import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { ProgramStudi } from "@/lib/types/program_studi";

export default function Kontak({ content }: { content: ProgramStudi }) {
   return (
      <FieldSet className="mt-4">
         <FieldLegend>Kontak Program Studi</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Alamat" value={content.kontak_program_studi?.alamat} />
                  <DetailItem label="Telepon" value={content.kontak_program_studi?.telepon} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Email" value={content.kontak_program_studi?.email} />
                  <DetailItem label="Alamat Website" value={content.kontak_program_studi?.alamat} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
