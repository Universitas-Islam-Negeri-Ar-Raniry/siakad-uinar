import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { ProgramStudi } from "@/lib/types/program_studi";
import { enumToLabel, joinNullable } from "@/lib/utils";

type Props = {
   content: ProgramStudi;
};

export default function Overview({ content }: Props) {
   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Fakultas" value={content.fakultas.nama} />
                  <DetailItem label="Kode Prodi" value={content.kode} />
                  <DetailItem label="Nama Prodi" value={content.nama} />
                  <DetailItem label="Nama Prodi (EN)" value={content.nama_en} />
                  <DetailItem label="Nama Singkat" value={content.nama_singkat} />
                  <DetailItem
                     label="Jenjang Pendidikan"
                     value={joinNullable(content.tingkat_pend.jenjang, content.tingkat_pend.keterangan)}
                  />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Gelar" value={content.gelar} />
                  <DetailItem label="Gelar (singkat)" value={content.gelar_singkat} />
                  <DetailItem label="Gelar (EN)" value={content.gelar_en} />
                  <DetailItem label="Gelar (singkat) (EN)" value={content.gelar_singkat_en} />
                  <DetailItem label="Status" value={enumToLabel(content.status)} />
                  <DetailItem label="Status di SPMB" value={enumToLabel(content.status_spmb)} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
