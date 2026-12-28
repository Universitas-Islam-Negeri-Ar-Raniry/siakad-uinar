import { DetailItem, DetailList } from "@/lib/detail";
import { sanitizeRichText } from "@/lib/sanitize";
import type { ProgramStudi } from "@/lib/types/program_studi";

export default function KemampuanKerja({ content }: { content: ProgramStudi }) {
   return (
      <div className="row">
         <DetailList>
            <DetailItem
               label="Kemampuan Kerja"
               value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.skpi_kemampuan_kerja?.kemampuan) }} />}
            />
            <DetailItem
               label="Kemampuan Kerja (EN)"
               value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.skpi_kemampuan_kerja?.kemampuan_en) }} />}
            />
         </DetailList>
      </div>
   );
}
