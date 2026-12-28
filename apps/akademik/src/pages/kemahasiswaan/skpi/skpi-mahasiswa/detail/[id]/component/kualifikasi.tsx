import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import type { DetailContent } from "../../../utils";
import { sanitizeRichText } from "@/lib/sanitize";

export default function Kualifikasi({ content }: { content: DetailContent }) {
   return (
      <div className="row mt-4">
         <div className="col-12 text-center">
            <Separator className="bg-black" />
            <div className="m-2">
               <div className="text-base font-bold">03. INFORMASI TENTANG KUALIFIKASI DAN HASIL YANG DICAPAI.</div>
               <div className="text-[#999] italic">Information Identifying the Qualification and Outcomes Obtained</div>
            </div>
            <Separator className="bg-black" />
         </div>
         <div className="col-12 mt-4">
            <div className="row">
               <div className="col-6">
                  <FieldSet>
                     <FieldLegend>Capaian Pembelajaran</FieldLegend>
                     <FieldGroup className="gap-1">
                        <div>
                           <h2>KEMAMPUAN BIDANG KERJA</h2>
                           <div
                              className="text-justify"
                              dangerouslySetInnerHTML={{
                                 __html: sanitizeRichText(content?.program_studi?.skpi_kemampuan_kerja?.kemampuan),
                              }}
                           />
                        </div>
                        <div className="mt-4">
                           <h2>PENGUASAAN PENGETAHUAN</h2>
                           <div
                              className="text-justify"
                              dangerouslySetInnerHTML={{
                                 __html: sanitizeRichText(content?.program_studi?.skpi_penguasaan?.penguasaan),
                              }}
                           />
                        </div>
                        <div className="mt-4">
                           <h2>SIKAP KHUSUS</h2>
                           <div
                              className="text-justify"
                              dangerouslySetInnerHTML={{
                                 __html: sanitizeRichText(content?.program_studi?.skpi_sikap?.sikap),
                              }}
                           />
                        </div>
                     </FieldGroup>
                  </FieldSet>
               </div>
               <div className="col-6">
                  <FieldSet>
                     <FieldLegend>Learning Outcomes</FieldLegend>
                     <FieldGroup className="gap-1">
                        <div>
                           <h2>WORKING CAPABILITY</h2>
                           <div
                              className="text-justify"
                              dangerouslySetInnerHTML={{
                                 __html: sanitizeRichText(content?.program_studi?.skpi_kemampuan_kerja?.kemampuan_en),
                              }}
                           />
                        </div>
                        <div className="mt-4">
                           <h2>KNOWLEDGE COMPETENCIES</h2>
                           <div
                              className="text-justify"
                              dangerouslySetInnerHTML={{
                                 __html: sanitizeRichText(content?.program_studi?.skpi_penguasaan?.penguasaan_en),
                              }}
                           />
                        </div>
                        <div className="mt-4">
                           <h2>SPECIAL ATTITUDE</h2>
                           <div
                              className="text-justify"
                              dangerouslySetInnerHTML={{
                                 __html: sanitizeRichText(content?.program_studi?.skpi_sikap?.sikap_en),
                              }}
                           />
                        </div>
                     </FieldGroup>
                  </FieldSet>
               </div>
            </div>
         </div>
      </div>
   );
}
