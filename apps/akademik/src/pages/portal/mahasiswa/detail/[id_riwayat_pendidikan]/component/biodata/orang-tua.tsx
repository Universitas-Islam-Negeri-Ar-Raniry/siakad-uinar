import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { DetailProps } from "../../utils";
import { formatTanggalID } from "@/lib/utils";

export default function OrangTua({ ...content }: DetailProps) {
   return (
      <div className="row">
         <div className="col-12 col-md-6">
            <FieldSet>
               <FieldLegend>Ayah</FieldLegend>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <DetailList col="12">
                        <DetailItem label="NIK" value={content?.ayah?.nik} />
                        <DetailItem label="Nama" value={content?.ayah?.nama} />
                        <DetailItem label="Tanggal Lahir" value={formatTanggalID(content?.ayah?.tanggal_lahir)} />
                        <DetailItem label="Pendidikan" value={content?.ayah?.jenjang_pend?.nama} />
                        <DetailItem label="Pekerjaan" value={content?.ayah?.pekerjaan?.nama} />
                        <DetailItem label="Penghasilan" value={content?.ayah?.penghasilan?.nama} />
                        <DetailItem label="Kebutuhan Khusus" value={content?.ayah?.kebutuhan_khusus?.nama} />
                     </DetailList>
                  </div>
               </FieldGroup>
            </FieldSet>
         </div>
         <div className="col-12 col-md-6">
            <FieldSet>
               <FieldLegend>Ibu</FieldLegend>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <DetailList col="12">
                        <DetailItem label="NIK" value={content?.ibu?.nik} />
                        <DetailItem label="Nama" value={content?.ibu?.nama} />
                        <DetailItem label="Tanggal Lahir" value={formatTanggalID(content?.ibu?.tanggal_lahir)} />
                        <DetailItem label="Pendidikan" value={content?.ibu?.jenjang_pend?.nama} />
                        <DetailItem label="Pekerjaan" value={content?.ibu?.pekerjaan?.nama} />
                        <DetailItem label="Penghasilan" value={content?.ibu?.penghasilan?.nama} />
                        <DetailItem label="Kebutuhan Khusus" value={content?.ibu?.kebutuhan_khusus?.nama} />
                     </DetailList>
                  </div>
               </FieldGroup>
            </FieldSet>
         </div>
      </div>
   );
}
