import { FieldGroup, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { KelasKuliah } from "@/lib/types/kelas_kuliah";
import { joinNullable } from "@/lib/utils";

export default function Overview({
   content,
}: {
   content: KelasKuliah & {
      _count: {
         krs_detail: number;
      };
   };
}) {
   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem
                     label="Program Studi"
                     value={joinNullable(content.program_studi.tingkat_pend.jenjang, content.program_studi.nama)}
                  />
                  <DetailItem
                     label="Mata Kuliah"
                     value={joinNullable(
                        content.matakuliah_kurikulum.matakuliah.kode,
                        content.matakuliah_kurikulum.matakuliah.nama,
                        `(${joinNullable(`${content.matakuliah_kurikulum.matakuliah.sks} SKS`, `Semester ${content.matakuliah_kurikulum.semester}`)})`,
                     )}
                  />
                  <DetailItem label="Kurikulum" value={content.tahun_kurikulum.tahun} />
                  <DetailItem label="Kapasitas" value={content.kapasitas} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="Periode" value={content.periode.nama} />
                  <DetailItem label="Nama Kelas" value={content.nama} />
                  <DetailItem label="Sistem Kuliah" value={content.sistem_kuliah.nama} />
                  <DetailItem label="Peserta" value={content._count.krs_detail ?? 0} />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
