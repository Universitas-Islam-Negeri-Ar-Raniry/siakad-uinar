import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { endpoint } from "./utils";
import { lazy } from "react";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import type { PerguruanTinggi } from "@/lib/types/perguruan_tinggi";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Edit } from "lucide-react";

const Biodata = lazy(() => import("./component/biodata"));
const Pejabat = lazy(() => import("./component/pejabat"));
const Akreditasi = lazy(() => import("./component/akreditasi"));
const Informasi = lazy(() => import("./component/informasi"));
const Kontak = lazy(() => import("./component/kontak"));

const ID_PERGURUAN_TINGGI = "395e7c45-e1ce-488c-a18c-002b72a84071";

export default function Index() {
   const { content, isLoading } = useGetQueryDetail<PerguruanTinggi>({
      id: "395e7c45-e1ce-488c-a18c-002b72a84071",
      endpoint,
   });

   return (
      <Skeleton loading={isLoading} name="data_pelengkap_perguruan_tinggi_data_perguruan_tinggi">
         <CardDetail
            title="Perguruan Tinggi"
            endpoint={endpoint}
            fullRedirect={false}
            cardAction={
               <Button className="bg-yellow-600 hover:bg-yellow-700" asChild>
                  <Link to={`${endpoint}/forms/${ID_PERGURUAN_TINGGI}`}>
                     <Edit /> Edit
                  </Link>
               </Button>
            }
         >
            <BoneSuspense name="data_pelengkap_perguruan_tinggi_data_perguruan_tinggi_biodata">
               <Biodata content={content} />
            </BoneSuspense>
            <BoneSuspense className="mt-4" name="data_pelengkap_perguruan_tinggi_data_perguruan_tinggi_pejabat">
               <Pejabat content={content} />
            </BoneSuspense>
            <BoneSuspense className="mt-4" name="data_pelengkap_perguruan_tinggi_data_perguruan_tinggi_akreditasi">
               <Akreditasi content={content} />
            </BoneSuspense>
            <BoneSuspense className="mt-4" name="data_pelengkap_perguruan_tinggi_data_perguruan_tinggi_informasi">
               <Informasi content={content} />
            </BoneSuspense>
            <BoneSuspense className="mt-4" name="data_pelengkap_perguruan_tinggi_data_perguruan_tinggi_kontak">
               <Kontak content={content} />
            </BoneSuspense>
         </CardDetail>
      </Skeleton>
   );
}
