import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { AktivitasMbkm } from "@/lib/types/aktivitas_mbkm";

export default function InstansiTujuan({ content }: { content?: AktivitasMbkm }) {
   return (
      <FieldSet className="mt-4">
         <FieldLegend>Instansi Tujuan</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="12">
                  <DetailItem label="Instansi" value={content?.instansi?.nama} />
                  <DetailItem label="Posisi Pekerjaan" value={content?.posisi_pekerjaan_mitra?.posisi_pekerjaan?.nama} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
