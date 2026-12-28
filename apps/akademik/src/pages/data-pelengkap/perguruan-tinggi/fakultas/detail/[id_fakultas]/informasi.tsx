import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import { sanitizeRichText } from "@/lib/sanitize";
import type { Fakultas } from "@/lib/types/fakultas";

export default function Informasi({ content }: { content: Fakultas }) {
   return (
      <FieldSet className="mt-4">
         <FieldLegend>Informasi Fakultas</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Visi" value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content.visi) }} />} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Misi" value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content.misi) }} />} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
