import CardDetail from "@/components/card-detail";
import { Separator } from "@/components/ui/separator";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { Fakultas } from "@/lib/types/fakultas";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { lazy } from "react";
import { useParams } from "react-router-dom";

const endpoint = "/data-pelengkap/perguruan-tinggi/fakultas";

const Overview = lazy(() => import("./overview"));
const Pejabat = lazy(() => import("./pejabat"));
const Informasi = lazy(() => import("./informasi"));

export default function Index() {
   const { id_fakultas } = useParams();

   const { content, isLoading } = useGetQueryDetail<Fakultas>({
      endpoint,
      id: id_fakultas,
   });

   return (
      <Skeleton loading={isLoading} name="data_pelengkap_perguruan_tinggi_fakultas_detail">
         <CardDetail title="Fakultas" endpoint={endpoint}>
            <BoneSuspense name="data_pelengkap_perguruan_tinggi_fakultas_detail_overview">
               <Overview content={content} />
            </BoneSuspense>
            <Separator className="mt-4" />
            <BoneSuspense name="data_pelengkap_perguruan_tinggi_fakultas_detail_pejabat">
               <Pejabat content={content} />
            </BoneSuspense>
            <Separator className="mt-4" />
            <BoneSuspense name="data_pelengkap_perguruan_tinggi_fakultas_detail_informasi">
               <Informasi content={content} />
            </BoneSuspense>
         </CardDetail>
      </Skeleton>
   );
}
