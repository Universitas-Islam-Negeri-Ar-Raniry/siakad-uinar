import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { Fakultas } from "@/lib/types/fakultas";

export default function Overview({ content }: { content: Fakultas }) {
   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Kode Fakultas" value={content.kode} />
                  <DetailItem label="Nama Fakultas" value={content.nama} />
                  <DetailItem label="Nama Fakultas (EN)" value={content.nama_en} />
                  <DetailItem label="Singkatan" value={content.nama_singkat} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Alamat" value={content.alamat} />
                  <DetailItem label="Telepon" value={content.telepon} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
