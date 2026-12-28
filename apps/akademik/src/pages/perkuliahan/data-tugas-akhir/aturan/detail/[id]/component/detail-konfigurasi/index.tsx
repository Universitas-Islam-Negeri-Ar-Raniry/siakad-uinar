import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { AturanTugasAkhir } from "@/lib/types/aturan_tugas_akhir";
import { joinNullable } from "@/lib/utils";

export default function Index({ content }: { content: AturanTugasAkhir }) {
   const unit =
      content?.level === "UNIVERSITAS"
         ? "UIN Ar-Raniry Banda Aceh"
         : content?.level === "FAKULTAS"
           ? (content?.fakultas?.nama ?? "-")
           : content?.level === "PROGRAM_STUDI"
             ? (joinNullable(content?.program_studi?.tingkat_pend?.jenjang, content?.program_studi?.nama) ?? "-")
             : "-";

   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="12">
                  <DetailItem label="Unit" value={unit} />
                  <DetailItem label="Periode Mulai Berlaku" value={content?.periode?.nama} />
                  <DetailItem label="Jenis Tugas Akhir" value={content?.jenis_aktivitas_mahasiswa?.nama} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
