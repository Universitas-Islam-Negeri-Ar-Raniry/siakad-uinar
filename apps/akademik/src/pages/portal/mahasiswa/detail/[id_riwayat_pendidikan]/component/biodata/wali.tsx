import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { DetailProps } from "../../utils";
import { formatTanggalID } from "@/lib/utils";

export default function Wali({ ...content }: DetailProps) {
   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="12">
                  <DetailItem label="Nama" value={content.wali?.nama} />
                  <DetailItem label="Tanggal Lahir" value={formatTanggalID(content.wali?.tanggal_lahir)} />
                  <DetailItem label="Pendidikan" value={content.wali?.jenjang_pend?.nama} />
                  <DetailItem label="Pekerjaan" value={content.wali?.pekerjaan?.nama} />
                  <DetailItem label="Penghasilan" value={content.wali?.penghasilan?.nama} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
