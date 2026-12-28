import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { ContentDetail } from "../../utils";
import { joinNullable } from "@/lib/utils";

export default function Overview({ content }: { content: ContentDetail }) {
   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="NIM" value={content.nim} />
                  <DetailItem label="Nama Mahasiswa" value={content.mahasiswa?.nama_mahasiswa} />
                  <DetailItem label="Periode Masuk" value={content.periode.nama} />
                  <DetailItem label="SKS Diakui" value={content.sks_diakui} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem
                     label="Program Studi"
                     value={joinNullable(content.program_studi.tingkat_pend.jenjang, content.program_studi.nama)}
                  />
                  <DetailItem label="Tahun Kurikulum" value={content.tahun_kurikulum?.tahun} />
                  <DetailItem label="Jenis Pendaftaran" value={content.jenis_pendaftaran?.nama} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
