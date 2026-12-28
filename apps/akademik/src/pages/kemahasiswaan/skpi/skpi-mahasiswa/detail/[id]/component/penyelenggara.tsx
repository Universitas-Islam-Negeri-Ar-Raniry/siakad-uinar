import { Separator } from "@/components/ui/separator";
import type { DetailContent } from "../../../utils";

export default function Penyelenggara({ content }: { content: DetailContent }) {
   const sistemPenilaian = (content?.kurikulum_prodi?.skala_nilai_kurikulum ?? [])
      .map((item) => `${item?.skala_nilai?.grade} = ${Number(item?.bobot ?? 0).toFixed(2)}`)
      .join(", ");

   return (
      <div className="row mt-4">
         <div className="col-12 text-center">
            <Separator className="bg-black" />
            <div className="m-2">
               <div className="text-base font-bold">02. INFORMASI TENTANG IDENTITAS DIRI PENYELENGGARA PROGRAM.</div>
               <div className="text-[#999] italic">Information Identifying the Awarding Institution</div>
            </div>
            <Separator className="bg-black" />
         </div>
         <div className="col-12 mt-4">
            <div className="row">
               <div className="col-6">
                  <h2>SK PENDIRIAN PERGURUAN TINGGI</h2>
                  <p className="italic text-[#999]">Awarding Instituion's License</p>
                  <div>{content?.pt?.nomor_sk_pendirian}</div>
               </div>
               <div className="col-6">
                  <h2>PERSYARATAN PENERIMAAN</h2>
                  <p className="italic text-[#999]">Entry Requirements</p>
                  <div>{content?.program_studi?.info_skpi?.syarat_penerimaan}</div>
               </div>
            </div>
            <div className="row mt-4">
               <div className="col-6">
                  <h2>NAMA PERGURUAN TINGGI</h2>
                  <p className="italic text-[#999]">Awarding Instituion</p>
                  <div>{content?.pt?.nama}</div>
               </div>
               <div className="col-6">
                  <h2>AKREDITASI PERGURUAN TINGGI</h2>
                  <p className="italic text-[#999]">Accreditation of University</p>
                  <div>{content?.pt?.akreditasi?.nama}</div>
               </div>
            </div>
            <div className="row mt-4">
               <div className="col-6">
                  <h2>NO. SK AKREDITASI PERGURUAN TINGGI</h2>
                  <p className="italic text-[#999]">Accreditation Number of University</p>
                  <div>{content?.pt?.nomor_sk_akreditasi}</div>
               </div>
               <div className="col-6">
                  <h2>BAHASA PENGANTAR KULIAH</h2>
                  <p className="italic text-[#999]">Language of Instruction</p>
                  <div>{content?.program_studi?.info_skpi?.bahasa_pengantar}</div>
               </div>
            </div>
            <div className="row mt-4">
               <div className="col-6">
                  <h2>PROGRAM STUDI</h2>
                  <p className="italic text-[#999]">Major</p>
                  <div>{content?.program_studi?.nama}</div>
               </div>
               <div className="col-6">
                  <h2>AKREDITASI PROGRAM STUDI</h2>
                  <p className="italic text-[#999]">Accreditation of Study Program</p>
                  <div>{content?.program_studi?.akreditasi_program_studi?.akreditasi?.nama}</div>
               </div>
            </div>
            <div className="row mt-4">
               <div className="col-6">
                  <h2>NO. SK AKREDITASI PROGRAM STUDI</h2>
                  <p className="italic text-[#999]">Accreditation Number of Study Program</p>
                  <div>{content?.program_studi?.akreditasi_program_studi?.no_sk_akreditasi}</div>
               </div>
               <div className="col-6">
                  <h2>SISTEM PENILAIAN</h2>
                  <p className="italic text-[#999]">Grading System</p>
                  <div>{sistemPenilaian || "-"}</div>
               </div>
            </div>
            <div className="row mt-4">
               <div className="col-6">
                  <h2>JENIS PROGRAM PENDIDIKAN</h2>
                  <p className="italic text-[#999]">Type of Study</p>
                  <div>{content?.program_studi?.info_skpi?.jenis_pendidikan}</div>
               </div>
               <div className="col-6">
                  <h2>JENIS PROGRAM PENDIDIKAN LANJUTAN</h2>
                  <p className="italic text-[#999]">Type of Further Study</p>
                  <div>{content?.program_studi?.info_skpi?.jenis_pendidikan_lanjut}</div>
               </div>
            </div>
            <div className="row mt-4">
               <div className="col-6">
                  <h2>JENJANG PENDIDIKAN</h2>
                  <p className="italic text-[#999]">Level of Education</p>
                  <div>
                     {content?.program_studi?.tingkat_pend?.keterangan} ( {content?.program_studi?.tingkat_pend?.jenjang} )
                  </div>
               </div>
               <div className="col-6">
                  <h2>JENJANG PENDIDIKAN LANJUTAN</h2>
                  <p className="italic text-[#999]">Access to Further Study</p>
                  <div>
                     {content?.program_studi?.info_skpi?.tingkat_pend?.keterangan} ({" "}
                     {content?.program_studi?.info_skpi?.tingkat_pend?.jenjang} )
                  </div>
               </div>
            </div>
            <div className="row mt-4">
               <div className="col-6">
                  <h2>JENJANG KUALIFIKASI SESUAI KKNI</h2>
                  <p className="italic text-[#999]">Level of Qualification the National Qualification Framework</p>
                  <div>{content?.program_studi?.info_skpi?.level_kkni}</div>
               </div>
               <div className="col-6">
                  <h2>LAMA STUDI REGULER</h2>
                  <p className="italic text-[#999]">Regular Length of Study</p>
                  <div>{content?.program_studi?.info_skpi?.lama_studi}</div>
               </div>
            </div>
            <div className="row mt-4">
               <div className="col-6">
                  <h2>STATUS PROFESI (BILA ADA)</h2>
                  <p className="italic text-[#999]">Professional Status (If Applicable)</p>
                  <div>{content?.program_studi?.info_skpi?.status_profesi ?? "-"}</div>
               </div>
            </div>
         </div>
      </div>
   );
}
