import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { AturanProposal } from "@/lib/types/aturan_proposal";
import { joinNullable } from "@/lib/utils";

export default function DetailSettings({ content }: { content: AturanProposal }) {
   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="12">
                  <DetailItem label="Periode" value={content.periode.nama} />
                  <DetailItem
                     label="Program Studi"
                     value={joinNullable(content.program_studi.tingkat_pend.jenjang, content.program_studi.nama)}
                  />
                  <DetailItem label="Jenis Aktivitas" value={content.jenis_aktivitas_mahasiswa.nama} />
                  <DetailItem label="Minimal SKS Lulus" value={content.minimal_sks_lulus ?? "Belum diatur (pengajuan ditutup)"} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
