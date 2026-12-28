import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { PerguruanTinggi } from "@/lib/types/perguruan_tinggi";

export default function Kontak({ content }: { content: PerguruanTinggi }) {
   return (
      <FieldSet className="mt-4">
         <FieldLegend>Kontak</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList>
                  <DetailItem label="Alamat" value={content?.alamat} />
                  <DetailItem label="Telepon" value={content?.telepon} />
                  <DetailItem label="Email" value={content?.email} />
                  <DetailItem label="Alamat Website" value={content?.alamat_website} />
                  <DetailItem label="Fax" value={content?.fax} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
