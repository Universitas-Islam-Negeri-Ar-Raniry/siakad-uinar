import { DetailItem, DetailList } from "@/lib/detail";
import { sanitizeRichText } from "@/lib/sanitize";
import type { ProgramStudi } from "@/lib/types/program_studi";

export default function SettingsKKNI({ content }: { content: ProgramStudi }) {
   return (
      <div className="row">
         <DetailList>
            <DetailItem
               label="Pendahuluan"
               value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.skpi_kkni?.pendahuluan) }} />}
            />
            <DetailItem
               label="Pendahuluan (EN)"
               value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.skpi_kkni?.pendahuluan_en) }} />}
            />
            <DetailItem
               label="Info KKNI"
               value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.skpi_kkni?.info_kkni) }} />}
            />
            <DetailItem
               label="Info KKNI (EN)"
               value={<div dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.skpi_kkni?.info_kkni_en) }} />}
            />
         </DetailList>
      </div>
   );
}
