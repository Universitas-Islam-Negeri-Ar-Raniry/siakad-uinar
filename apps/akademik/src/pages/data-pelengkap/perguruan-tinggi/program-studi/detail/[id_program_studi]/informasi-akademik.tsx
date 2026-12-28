import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { ProgramStudi } from "@/lib/types/program_studi";
import { enumToLabel } from "@/lib/utils";

export default function InformasiAkademik({ content }: { content: ProgramStudi }) {
   return (
      <FieldSet className="mt-4">
         <FieldLegend>Informasi Akademik</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="SKS Lulus Minimal" value={content.informasi_akademik_program_studi?.sks_lulus_minimal} />
                  <DetailItem label="IPK Lulus Minimal" value={content.informasi_akademik_program_studi?.ipk_lulus_minimal} />
                  <DetailItem
                     label="Tugas Akhir Menjadi Syarat Kelulusan?"
                     value={enumToLabel(content.informasi_akademik_program_studi?.tugas_akhir_wajib_untuk_kelulusan)}
                  />
               </DetailList>
               <DetailList col="6">
                  <DetailItem
                     label="Jenis Tugas Akhir"
                     value={content?.informasi_akademik_program_studi?.jenis_aktivitas_mahasiswa?.nama}
                  />
                  <DetailItem
                     label="Jumlah Maksimal Dosen Pembimbing"
                     value={content.informasi_akademik_program_studi?.maks_dosen_pembimbing}
                  />
                  <DetailItem label="Jumlah Maksimal Dosen Penguji" value={content.informasi_akademik_program_studi?.maks_dosen_penguji} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
