import { DetailItem, DetailList } from "@/lib/detail";
import { sanitizeRichText } from "@/lib/sanitize";
import type { ProgramStudi } from "@/lib/types/program_studi";

export default function SikapKhusus({ content }: { content: ProgramStudi }) {
   return (
      <div className="row">
         <DetailList>
            <DetailItem
               label="Sikap Khusus"
               value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.skpi_sikap?.sikap) }} />}
            />
            <DetailItem
               label="Sikap Khusus (EN)"
               value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.skpi_sikap?.sikap_en) }} />}
            />
         </DetailList>
      </div>
   );
}
