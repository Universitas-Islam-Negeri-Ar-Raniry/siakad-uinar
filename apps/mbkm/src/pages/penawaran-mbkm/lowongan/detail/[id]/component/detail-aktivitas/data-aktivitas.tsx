import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { LowonganMbkm } from "@/lib/types/lowongan_mbkm";
import { enumToLabel, joinNullable } from "@/lib/utils";

export default function DataAktivitas({ content }: { content?: LowonganMbkm }) {
   const unitPengampu = content?.program_studi_lowongan_mbkm_id_unit_pengampuToprogram_studi;
   const unitPelaksana = content?.program_studi_lowongan_mbkm_id_unit_pelaksanaToprogram_studi;

   return (
      <FieldSet>
         <FieldLegend>Data Aktivitas</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Kode" value={content?.kode} />
                  <DetailItem label="Judul" value={content?.judul} />
                  <DetailItem label="Program MBKM" value={content?.program_mbkm ? enumToLabel(content.program_mbkm) : undefined} />
                  <DetailItem label="Jenis Aktivitas" value={content?.jenis_aktivitas_mahasiswa?.nama} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Periode" value={content?.periode?.nama} />
                  <DetailItem label="Unit Pengampu" value={joinNullable(unitPengampu?.tingkat_pend?.jenjang, unitPengampu?.nama)} />
                  <DetailItem label="Unit Pelaksana" value={joinNullable(unitPelaksana?.tingkat_pend?.jenjang, unitPelaksana?.nama)} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
