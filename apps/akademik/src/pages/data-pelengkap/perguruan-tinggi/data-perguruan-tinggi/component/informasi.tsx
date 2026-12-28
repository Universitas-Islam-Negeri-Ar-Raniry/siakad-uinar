import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import { sanitizeRichText } from "@/lib/sanitize";
import type { PerguruanTinggi } from "@/lib/types/perguruan_tinggi";

export default function Informasi({ content }: { content: PerguruanTinggi }) {
   return (
      <FieldSet className="mt-4">
         <FieldLegend>Informasi</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList>
                  <DetailItem label="Visi" value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.visi) }} />} />
                  <DetailItem label="Misi" value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.misi) }} />} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
