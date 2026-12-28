import { FieldGroup, FieldSet } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { DetailItem, DetailList } from "@/lib/detail";
import type { KurikulumProdi } from "@/lib/types/kurikulum_prodi";
import { enumToLabel, joinNullable } from "@/lib/utils";

export default function Overview({ content }: { content: KurikulumProdi }) {
   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Kode Prodi" value={content?.program_studi?.kode} />
                  <DetailItem
                     label="Program Studi"
                     value={joinNullable(content.program_studi.tingkat_pend.jenjang, content?.program_studi?.nama)}
                  />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Tahun Kurikulum" value={content?.tahun_kurikulum?.tahun} />
                  <DetailItem label="Jenis Kurikulum" value={enumToLabel(content?.jenis)?.toUpperCase()} />
               </DetailList>
            </div>
            <Separator />
         </FieldGroup>
      </FieldSet>
   );
}
