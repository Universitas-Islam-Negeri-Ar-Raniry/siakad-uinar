import { Separator } from "@/components/ui/separator";
import type { DetailContent } from "../../../utils";
import { sanitizeRichText } from "@/lib/sanitize";
import QualificationMatrix from "./qualification-matrix";

export default function KKNI({ content }: { content: DetailContent }) {
   return (
      <div className="row mt-4">
         <div className="col-12 text-center">
            <Separator className="bg-black" />
            <div className="m-2">
               <div className="text-base font-bold">05. KERANGKA KUALIFIKASI NASIONAL INDONESIA (KKNI).</div>
               <div className="text-[#999] italic">Indonesian Qualification Framework</div>
            </div>
            <Separator className="bg-black" />
         </div>
         <div className="col-12 mt-4">
            <div className="row">
               <div className="col-6">
                  <div
                     className="text-justify"
                     dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.program_studi?.skpi_kkni?.info_kkni) }}
                  />
               </div>
               <div className="col-6">
                  <div
                     className="text-justify"
                     dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.program_studi?.skpi_kkni?.info_kkni_en) }}
                  />
               </div>
            </div>
            <div className="mt-4">
               <QualificationMatrix />
            </div>
         </div>
      </div>
   );
}
