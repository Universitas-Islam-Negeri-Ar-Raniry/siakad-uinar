import { DetailItem, DetailList } from "@/lib/detail";
import { sanitizeRichText } from "@/lib/sanitize";
import type { ProgramStudi } from "@/lib/types/program_studi";

export default function PenguasaanPengetahuan({ content }: { content: ProgramStudi }) {
   return (
      <div className="row">
         <DetailList>
            <DetailItem
               label="Penguasaan Pengetahuan"
               value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.skpi_penguasaan?.penguasaan) }} />}
            />
            <DetailItem
               label="Penguasaan Pengetahuan (EN)"
               value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.skpi_penguasaan?.penguasaan_en) }} />}
            />
         </DetailList>
      </div>
   );
}
