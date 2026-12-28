import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { endpoint, type MonitoringRuang } from "./utils";
import { lazy } from "react";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { isNotEmpty } from "@/lib/utils";

const Summary = lazy(() => import("./component/summary"));
const Utilisasi = lazy(() => import("./component/utilisasi"));
const Ruang = lazy(() => import("./component/ruang"));
const Detail = lazy(() => import("./component/detail"));

export default function Index() {
   const { content, isLoading } = useGetQueryDetail<MonitoringRuang>({
      endpoint,
      forceEnable: true,
   });

   return (
      <Skeleton loading={isLoading} name="perkuliahan_kelas_monitoring_ruang">
         {isNotEmpty(content) && (
            <CardDetail title="Monitoring Ruang Kuliah" fullRedirect={false}>
               <div className="space-y-6">
                  <BoneSuspense name="perkuliahan_kelas_monitoring_ruang_summary">
                     <Summary content={content} />
                  </BoneSuspense>

                  <BoneSuspense name="perkuliahan_kelas_monitoring_ruang_utilisasi">
                     <Utilisasi content={content} />
                  </BoneSuspense>

                  <BoneSuspense name="perkuliahan_kelas_monitoring_ruang_ruang">
                     <Ruang content={content} />
                  </BoneSuspense>

                  <BoneSuspense name="perkuliahan_kelas_monitoring_ruang_detail">
                     <Detail content={content} />
                  </BoneSuspense>
               </div>
            </CardDetail>
         )}
      </Skeleton>
   );
}
