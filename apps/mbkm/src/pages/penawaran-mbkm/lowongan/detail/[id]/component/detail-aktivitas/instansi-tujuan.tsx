import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { LowonganMbkm } from "@/lib/types/lowongan_mbkm";

export default function InstansiTujuan({ content }: { content?: LowonganMbkm }) {
   const posisiPekerjaanMitra = content?.instansi?.posisi_pekerjaan_mitra ?? [];

   return (
      <FieldSet>
         <FieldLegend>Instansi Tujuan</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="12">
                  <DetailItem label="Instansi Tujuan" value={content?.instansi?.nama} />
                  <DetailItem
                     label="Posisi Pekerjaan"
                     value={
                        posisiPekerjaanMitra.length ? (
                           <ul>
                              {posisiPekerjaanMitra.map((posisi) => (
                                 <li key={posisi.id}>{posisi.posisi_pekerjaan?.nama}</li>
                              ))}
                           </ul>
                        ) : undefined
                     }
                  />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
