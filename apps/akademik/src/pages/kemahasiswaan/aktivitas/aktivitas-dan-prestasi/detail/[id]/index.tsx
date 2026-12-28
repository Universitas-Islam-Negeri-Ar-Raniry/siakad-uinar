import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { AktivitasPrestasi } from "@/lib/types/aktivitas_prestasi";
import { useParams } from "react-router-dom";
import { endpoint } from "../../utils";
import { lazy } from "react";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const DetailCard = lazy(() => import("./component/detail"));
const PenanggungJawab = lazy(() => import("./component/penanggung-jawab"));

export default function Index() {
   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<AktivitasPrestasi>({
      id,
      endpoint,
   });

   return (
      <Skeleton loading={isLoading} name="kemahasiswaan_aktivitas_aktivitas_dan_prestasi_detail">
         <CardDetail title="Aktivitas Dan Prestasi" endpoint={endpoint}>
            <BoneSuspense name="kemahasiswaan_aktivitas_aktivitas_dan_prestasi_detail_detail_card">
               <DetailCard content={content} />
            </BoneSuspense>
            <BoneSuspense className="mt-4" name="data_table">
               <PenanggungJawab content={content?.penanggung_jawab_aktivitas} />
            </BoneSuspense>
         </CardDetail>
      </Skeleton>
   );
}
