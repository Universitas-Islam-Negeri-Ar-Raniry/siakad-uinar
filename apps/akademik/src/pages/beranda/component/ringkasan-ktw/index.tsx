import { lazy } from "react";
import { endpoint, type DetailContent, type FilterValues, type TingkatPendidikan } from "../../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const KPIMetrik = lazy(() => import("./kpi-metrik"));
const MainChart = lazy(() => import("./main-chart"));
const SecondaryChart = lazy(() => import("./secondary-chart"));

export default function Index({ masaStudi, inputValue }: { masaStudi: TingkatPendidikan; inputValue: FilterValues }) {
   const { content, isLoading } = useGetQueryDetail<DetailContent>({
      endpoint,
      id: "ringkasan-ktw",
      params: inputValue,
   });

   return (
      <Skeleton loading={isLoading} name="beranda_component_ringkasan_ktw">
         <div className="mt-2">
            <BoneSuspense name="beranda_component_ringkasan_ktw_kpi_metrik">
               <KPIMetrik content={content} masaStudi={masaStudi} params={inputValue} />
            </BoneSuspense>
            <BoneSuspense name="beranda_component_ringkasan_ktw_main_chart">
               <MainChart content={content} masaStudi={masaStudi} params={inputValue} />
            </BoneSuspense>
            <BoneSuspense name="beranda_component_ringkasan_ktw_secondary_chart">
               <SecondaryChart content={content} />
            </BoneSuspense>
         </div>
      </Skeleton>
   );
}
