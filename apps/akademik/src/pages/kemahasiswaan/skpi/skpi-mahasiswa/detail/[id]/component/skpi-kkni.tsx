import { sanitizeRichText } from "@/lib/sanitize";
import type { RiwayatPendidikan } from "@/lib/types/riwayat_pendidikan";

export default function SKPIKKNI({ content }: { content: RiwayatPendidikan }) {
   return (
      <div className="row">
         <div className="col-12">
            <div className="row text-center">
               <div className="col-12">
                  <div className="text-2xl">Surat Keterangan Pendamping Ijazah</div>
                  <div className="italic text-[#999]">DIPLOMA SUPPLEMENT</div>
               </div>
            </div>
            <div className="row text-center mt-2">
               <div className="col-12">
                  <div className="text-2xl italic">No. : {content?.peserta_yudisium?.nomor_skpi ?? "-"}</div>
               </div>
            </div>
            <div className="row mt-2">
               <div
                  className="text-justify col-12"
                  dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.program_studi?.skpi_kkni?.pendahuluan) }}
               />
            </div>
            <div className="row mt-2">
               <div
                  className="text-justify col-12 italic text-[#999]"
                  dangerouslySetInnerHTML={{ __html: sanitizeRichText(content?.program_studi?.skpi_kkni?.pendahuluan_en) }}
               />
            </div>
         </div>
      </div>
   );
}
