import { FieldGroup, FieldSet } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { DetailItem, DetailList } from "@/lib/detail";
import type { Matakuliah } from "@/lib/types/matakuliah";
import { joinNullable } from "@/lib/utils";

export default function Overview({ content }: { content: Matakuliah }) {
   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Tahun Kurikulum" value={content.tahun_kurikulum.tahun} />
                  <DetailItem label="Kode Mata Kuliah" value={content.kode} />
                  <DetailItem label="Nama Mata Kuliah" value={content.nama} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem
                     label="Jenis Mata Kuliah"
                     value={joinNullable(content.mapping_jenis_matakuliah?.nama, content.mapping_jenis_matakuliah?.jenis_matakuliah.nama)}
                  />
                  <DetailItem label="Total SKS" value={content.sks} />
                  <DetailItem
                     label="Unit Pengampu"
                     value={joinNullable(content.program_studi.tingkat_pend.jenjang, content.program_studi.nama)}
                  />
               </DetailList>
            </div>
            <Separator />
         </FieldGroup>
      </FieldSet>
   );
}
