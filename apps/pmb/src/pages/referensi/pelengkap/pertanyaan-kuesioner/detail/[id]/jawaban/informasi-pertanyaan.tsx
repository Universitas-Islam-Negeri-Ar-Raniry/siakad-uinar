import { DetailItem, DetailList } from "@/components/detail";
import { Badge } from "@/components/ui/badge";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { iya_tidak } from "@/lib/types/iya_tidak";
import type { KuesionerPmb } from "@/lib/types/kuesioner_pmb";
import { enumToLabel } from "@/lib/utils";
import { labelPoin } from "../../../utils";

/** Ringkasan pertanyaan induk agar jelas pilihan jawaban di bawahnya milik pertanyaan mana. */
export function InformasiPertanyaan({ content }: { content?: KuesionerPmb | null }) {
   return (
      <FieldSet>
         <FieldLegend>Informasi Pertanyaan</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row gap-y-1">
               <DetailList col="12 col-md-6">
                  <DetailItem label="Kode" value={<span className="font-mono font-medium">{content?.kode}</span>} />
                  <DetailItem
                     label="Jenis Pertanyaan"
                     value={
                        content?.jenis_pertanyaan ? <Badge variant="secondary">{enumToLabel(content.jenis_pertanyaan)}</Badge> : undefined
                     }
                  />
               </DetailList>
               <DetailList col="12 col-md-6">
                  <DetailItem
                     label="Wajib Dijawab"
                     value={
                        content?.wajib ? (
                           <Badge variant={content.wajib === iya_tidak.IYA ? "default" : "outline"}>{enumToLabel(content.wajib)}</Badge>
                        ) : undefined
                     }
                  />
                  <DetailItem label="Poin Pertanyaan" value={<span className="tabular-nums">{labelPoin(content?.poin_pertanyaan)}</span>} />
               </DetailList>
               <DetailList col="12">
                  <DetailItem label="Pertanyaan" value={<span className="whitespace-pre-line">{content?.pertanyaan}</span>} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
