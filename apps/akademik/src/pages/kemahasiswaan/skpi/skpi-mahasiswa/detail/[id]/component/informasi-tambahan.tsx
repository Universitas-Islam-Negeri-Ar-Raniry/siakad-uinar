import { Separator } from "@/components/ui/separator";
import type { DetailContent } from "../../../utils";

export default function InformasiTambahan({ content }: { content: DetailContent }) {
   return (
      <div className="row mt-4">
         <div className="col-12 text-center">
            <Separator className="bg-black" />
            <div className="m-2">
               <div className="text-base font-bold">04. INFORMASI TAMBAHAN.</div>
               <div className="text-[#999] italic">Additional Informations</div>
            </div>
            <Separator className="bg-black" />
         </div>
         <div className="col-12 mt-4">
            <div className="row">
               <div className="col-6">
                  <div className="row">
                     <div className="col-12">
                        <h2>Keikutsertaan dalam organisasi eksternal kampus</h2>
                        <div>{content?.mahasiswa?.nama_mahasiswa?.toUpperCase()}</div>
                     </div>
                     <div className="col-12 mt-4">
                        <h2>Mendapat Sertifikat Keahlian Bidang Non Akademik (dikeluarkan oleh lembaga resmi)</h2>
                        <div>{content?.mahasiswa?.nama_mahasiswa?.toUpperCase()}</div>
                     </div>
                     <div className="col-12 mt-4">
                        <h2>Mendapat Sertifikat Keahlian Bidang Akademik (dikeluarkan oleh lembaga resmi)</h2>
                        <div>{content?.mahasiswa?.nama_mahasiswa?.toUpperCase()}</div>
                     </div>
                     <div className="col-12 mt-4">
                        <h2>Mendapat Sertifikat Kemampuan Bahasa Asing (dikeluarkan oleh lembaga resmi)</h2>
                        <div>{content?.mahasiswa?.nama_mahasiswa?.toUpperCase()}</div>
                     </div>
                  </div>
               </div>
               <div className="col-6">
                  <div className="row">
                     <div className="col-12">
                        <h2>Participation in external campus organizations</h2>
                        <div>{content?.mahasiswa?.nama_mahasiswa?.toUpperCase()}</div>
                     </div>
                     <div className="col-12 mt-4">
                        <h2>Obtain a Certificate of Non-Academic Expertise (issued by an official institution)</h2>
                        <div>{content?.mahasiswa?.nama_mahasiswa?.toUpperCase()}</div>
                     </div>
                     <div className="col-12 mt-4">
                        <h2>Obtain a Certificate of Academic Expertise (issued by an official institution)</h2>
                        <div>{content?.mahasiswa?.nama_mahasiswa?.toUpperCase()}</div>
                     </div>
                     <div className="col-12 mt-4">
                        <h2>Obtain a Foreign Language Proficiency Certificate (issued by an official institution)</h2>
                        <div>{content?.mahasiswa?.nama_mahasiswa?.toUpperCase()}</div>
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>
   );
}
