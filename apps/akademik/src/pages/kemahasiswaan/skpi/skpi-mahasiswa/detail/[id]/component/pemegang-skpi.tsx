import { Separator } from "@/components/ui/separator";
import type { RiwayatPendidikan } from "@/lib/types/riwayat_pendidikan";
import { formatTanggalID } from "@/lib/utils";

export default function PemegangSKPI({ content }: { content: RiwayatPendidikan }) {
   return (
      <div className="row mt-4">
         <div className="col-12 text-center">
            <Separator className="bg-black" />
            <div className="m-2">
               <div className="text-base font-bold">01. INFORMASI TENTANG IDENTITAS DIRI PEMEGANG SKPI.</div>
               <div className="text-[#999] italic">Information Identifying The Holder of Diploma Supplement</div>
            </div>
            <Separator className="bg-black" />
         </div>
         <div className="col-12 mt-4">
            <div className="row">
               <div className="col-6">
                  <h2>NAMA LENGKAP</h2>
                  <p className="italic text-[#999]">Full Name</p>
                  <div>{content?.mahasiswa?.nama_mahasiswa?.toUpperCase()}</div>
               </div>
               <div className="col-6">
                  <h2>TAHUN LULUS</h2>
                  <p className="italic text-[#999]">Year of Completion</p>
                  <div>{String(content?.peserta_yudisium?.periode_yudisium?.periode?.id_periode)?.slice(0, -1)}</div>
               </div>
            </div>
            <div className="row mt-4">
               <div className="col-6">
                  <h2>TEMPAT DAN TANGGAL LAHIR</h2>
                  <p className="italic text-[#999]">Date and Place of Birth</p>
                  <div>{content?.mahasiswa?.tempat_lahir}</div>
               </div>
               <div className="col-6">
                  <h2>NOMOR IJAZAH</h2>
                  <p className="italic text-[#999]">Diploma Number</p>
                  <div>{formatTanggalID(content?.mahasiswa?.tanggal_lahir, "d MMMM yyyy")}</div>
               </div>
            </div>
            <div className="row mt-4">
               <div className="col-6">
                  <h2>NOMOR INDUK MAHASISWA</h2>
                  <p className="italic text-[#999]">Student Identification Number</p>
                  <div>{content?.nim}</div>
               </div>
               <div className="col-6">
                  <h2>GELAR</h2>
                  <p className="italic text-[#999]">Name of Qualification</p>
                  <div>
                     {content?.program_studi?.gelar} ({content?.program_studi?.gelar_singkat})
                  </div>
               </div>
            </div>
            <div className="row mt-4">
               <div className="col-6">
                  <h2>NOMOR INDUK KEPENDUDUKAN</h2>
                  <p className="italic text-[#999]">National Identity Number</p>
                  <div>{content?.mahasiswa?.nik}</div>
               </div>
               <div className="col-6">
                  <h2>TAHUN MASUK</h2>
                  <p className="italic text-[#999]">Admission Year</p>
                  <div>{String(content?.id_periode_masuk)?.slice(0, -1)}</div>
               </div>
            </div>
         </div>
      </div>
   );
}
