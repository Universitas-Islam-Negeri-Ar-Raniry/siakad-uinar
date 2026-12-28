import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { ProgramStudi } from "@/lib/types/program_studi";
import { lazy } from "react";
import { useParams } from "react-router-dom";
import { Separator } from "@/components/ui/separator";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { isNotEmpty } from "@/lib/utils";

const endpoint = "/data-pelengkap/perguruan-tinggi/program-studi";

const Overview = lazy(() => import("./overview"));
const Pejabat = lazy(() => import("./pejabat"));
const InformasiAkademik = lazy(() => import("./informasi-akademik"));
const Akreditasi = lazy(() => import("./akreditasi"));
const Kontak = lazy(() => import("./kontak"));
const Informasi = lazy(() => import("./informasi"));

export default function Index() {
   const { id_program_studi } = useParams();

   const { content, isLoading } = useGetQueryDetail<ProgramStudi>({
      endpoint,
      id: id_program_studi,
   });

   return (
      <Skeleton loading={isLoading} name="data_pelengkap_perguruan_tinggi_program_studi_detail">
         {isNotEmpty(content) && (
            <CardDetail title="Program Studi" endpoint={endpoint}>
               <BoneSuspense name="data_pelengkap_perguruan_tinggi_program_studi_detail_overview">
                  <Overview content={content} />
               </BoneSuspense>
               <Separator className="mt-4" />
               <BoneSuspense name="data_pelengkap_perguruan_tinggi_program_studi_detail_pejabat" className="mt-4">
                  <Pejabat content={content} />
               </BoneSuspense>
               <Separator className="mt-4" />
               <BoneSuspense name="data_pelengkap_perguruan_tinggi_program_studi_detail_informasi_akademik" className="mt-4">
                  <InformasiAkademik content={content} />
               </BoneSuspense>
               <Separator className="mt-4" />
               <BoneSuspense name="data_pelengkap_perguruan_tinggi_program_studi_detail_akreditasi" className="mt-4">
                  <Akreditasi content={content} />
               </BoneSuspense>
               <Separator className="mt-4" />
               <BoneSuspense name="data_pelengkap_perguruan_tinggi_program_studi_detail_kontak" className="mt-4">
                  <Kontak content={content} />
               </BoneSuspense>
               <Separator className="mt-4" />
               <BoneSuspense name="data_pelengkap_perguruan_tinggi_program_studi_detail_informasi" className="mt-4">
                  <Informasi content={content} />
               </BoneSuspense>
            </CardDetail>
         )}
      </Skeleton>
   );
}
