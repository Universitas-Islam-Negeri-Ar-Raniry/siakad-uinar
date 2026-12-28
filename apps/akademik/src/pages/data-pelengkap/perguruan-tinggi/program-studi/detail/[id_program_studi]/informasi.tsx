import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DetailItem, DetailList } from "@/lib/detail";
import { sanitizeRichText } from "@/lib/sanitize";
import type { ProgramStudi } from "@/lib/types/program_studi";

export default function Informasi({ content }: { content: ProgramStudi }) {
   return (
      <FieldSet className="mt-4">
         <FieldLegend>Informasi Program Studi</FieldLegend>
         <FieldGroup className="gap-3">
            <div className="row">
               <DetailList col="6">
                  <DetailItem
                     label="Deskripsi"
                     value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content.informasi_program_studi?.deskripsi) }} />}
                  />
                  <DetailItem
                     label="Misi"
                     value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content.informasi_program_studi?.misi) }} />}
                  />
                  <DetailItem
                     label="Visi"
                     value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content.informasi_program_studi?.visi) }} />}
                  />
               </DetailList>
               <DetailList col="6">
                  <DetailItem
                     label="Kompetensi Prodi"
                     value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content.informasi_program_studi?.kompetensi) }} />}
                  />
                  <DetailItem
                     label="Capaian Pembelajaran"
                     value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content.informasi_program_studi?.capaian) }} />}
                  />
               </DetailList>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
