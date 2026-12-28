import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { AktivitasMbkm } from "@/lib/types/aktivitas_mbkm";
import { enumToLabel } from "@/lib/utils";

export default function DataAktivitas({ content }: { content?: AktivitasMbkm }) {
   return (
      <FieldSet>
         <FieldLegend>Data Aktivitas</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="NIM" value={content?.riwayat_pendidikan?.nim} />
                  <DetailItem label="Nama Mahasiswa" value={content?.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa} />
                  <DetailItem label="Periode" value={content?.periode?.nama} />
                  <DetailItem label="Status" value={content?.status_aktivitas_mbkm?.nama} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Jenis Aktivitas" value={content?.jenis_aktivitas_mahasiswa?.nama} />
                  <DetailItem label="Program MBKM" value={content?.program_mbkm ? enumToLabel(content.program_mbkm) : undefined} />
                  <DetailItem label="Judul" value={content?.judul} />
                  <DetailItem label="Judul (Inggris)" value={content?.judul_en} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
