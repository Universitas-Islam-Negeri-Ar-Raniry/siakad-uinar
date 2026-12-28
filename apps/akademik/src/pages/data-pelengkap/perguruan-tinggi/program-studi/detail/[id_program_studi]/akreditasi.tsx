import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import type { ProgramStudi } from "@/lib/types/program_studi";
import { formatTanggalID } from "@/lib/utils";

export default function Akreditasi({ content }: { content: ProgramStudi }) {
   return (
      <FieldSet className="mt-4">
         <FieldLegend>Akreditasi Program Studi</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem label="Lembaga Akreditasi" value={content.akreditasi_program_studi?.lembaga_akreditasi?.nama} />
                  <DetailItem label="Kelompok Prodi" value={content.akreditasi_program_studi?.kelompok_prodi?.nama} />
                  <DetailItem label="Kebutuhan Lulusan" value={content.akreditasi_program_studi?.kebutuhan_lulusan?.nama} />
                  <DetailItem label="Akreditasi" value={content.akreditasi_program_studi?.akreditasi?.nama} />
                  <DetailItem label="Nilai Akreditasi" value={content.akreditasi_program_studi?.nilai} />
               </DetailList>
               <DetailList col="6">
                  <DetailItem label="No. SK Akreditasi" value={content.akreditasi_program_studi?.no_sk_akreditasi} />
                  <DetailItem
                     label="Tanggal SK Akreditasi"
                     value={formatTanggalID(content.akreditasi_program_studi?.tanggal_sk_akreditasi)}
                  />
                  <DetailItem
                     label="Tanggal Berlaku Akreditasi"
                     value={formatTanggalID(content.akreditasi_program_studi?.tanggal_berlaku_akreditasi)}
                  />
                  <DetailItem
                     label="Tanggal Berakhir Akreditasi"
                     value={formatTanggalID(content.akreditasi_program_studi?.tanggal_berakhir_akreditasi)}
                  />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
