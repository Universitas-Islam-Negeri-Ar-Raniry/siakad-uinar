import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { endpoint, type DetailProps } from "../../utils";
import { lazy } from "react";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { StatusSemester } from "@/lib/types/status_semester";

const GrafikSKSDiambil = lazy(() => import("./grafik-sks-diambil"));
const GrafikSKSLulus = lazy(() => import("./grafik-sks-lulus"));
const GrafikIndeksPrestasi = lazy(() => import("./grafik-indeks-prestasi"));
const PieSKSTempuh = lazy(() => import("./pie-sks-tempuh"));
const PiePerbandinganNilai = lazy(() => import("./pie-perbandingan-nilai"));

export default function Index({ content }: { content: DetailProps }) {
   const { content: contentDetail, isLoading } = useGetQueryDetail<{
      program_studi: ProgramStudi;
      status_semester: StatusSemester[];
      total_sks_kurikulum: number;
      sks_tempuh: { sks_lulus: number; total_sks: number; belum_lulus: number };
      perbandingan_nilai: { nilai_huruf: string; sum_sks: number }[];
   }>({
      endpoint: `${endpoint}/kemajuan-belajar`,
      params: {
         id_program_studi: String(content.riwayat_pendidikan.id_prodi),
         id_riwayat_pendidikan: String(content.riwayat_pendidikan.id),
         id_tahun_kurikulum: String(content.riwayat_pendidikan.id_tahun_kurikulum),
      },
   });

   return (
      <Skeleton loading={isLoading} name="portal_mahasiswa_detail_kemajuan_belajar">
         <div className="mt-4">
            <div className="row">
               <div className="col-12">
                  <BoneSuspense name="portal_mahasiswa_detail_kemajuan_belajar_grafik_sks_diambil">
                     <GrafikSKSDiambil contentDetail={contentDetail} />
                  </BoneSuspense>
               </div>
            </div>
            <div className="row mt-4">
               <div className="col-12 col-md-6">
                  <BoneSuspense name="portal_mahasiswa_detail_kemajuan_belajar_grafik_sks_lulus">
                     <GrafikSKSLulus contentDetail={contentDetail} />
                  </BoneSuspense>
               </div>
               <div className="col-12 col-md-6">
                  <BoneSuspense name="portal_mahasiswa_detail_kemajuan_belajar_pie_sks_tempuh">
                     <PieSKSTempuh contentDetail={contentDetail} />
                  </BoneSuspense>
               </div>
            </div>
            <div className="row mt-4">
               <div className="col-12 col-md-6">
                  <BoneSuspense name="portal_mahasiswa_detail_kemajuan_belajar_grafik_indeks_prestasi">
                     <GrafikIndeksPrestasi contentDetail={contentDetail} />
                  </BoneSuspense>
               </div>
               <div className="col-12 col-md-6">
                  <BoneSuspense name="portal_mahasiswa_detail_kemajuan_belajar_pie_perbandingan_nilai">
                     <PiePerbandinganNilai contentDetail={contentDetail} />
                  </BoneSuspense>
               </div>
            </div>
         </div>
      </Skeleton>
   );
}
