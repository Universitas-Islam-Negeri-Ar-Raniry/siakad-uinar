import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { endpoint, type ContentOptions } from "./utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { isNotEmpty, useSelectOptions } from "@/lib/utils";
import CardAction from "./component/card-action";
import { lazy, useState } from "react";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const TabContent = lazy(() => import("./component/tab-content"));

export default function Index() {
   const [tabActive, setTabActive] = useState<string>("");

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   const optionsTingkatPend = useSelectOptions(contentOptions?.tingkat_pend, "id", "jenjang");

   const defaultTab = optionsTingkatPend?.[0]?.value;
   const currentTab = tabActive || defaultTab;

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_proposal_tugas_akhir_komposisi_nilai">
         {isNotEmpty(contentOptions) && (
            <CardDetail
               title="Komposisi Nilai Proposal"
               fullRedirect={false}
               cardAction={<CardAction tabActive={currentTab} contentOptions={contentOptions} />}
            >
               <Tabs defaultValue={defaultTab} onValueChange={(key) => setTabActive(key)}>
                  <TabsList>
                     {optionsTingkatPend.map((item) => (
                        <TabsTrigger key={item.value} value={item.value}>
                           {item.label}
                        </TabsTrigger>
                     ))}
                  </TabsList>
                  {optionsTingkatPend.map((item) => {
                     return (
                        <TabsContent value={item.value} key={item.value}>
                           <BoneSuspense className="data_table">
                              <TabContent contentOptions={contentOptions} tabActive={tabActive} />
                           </BoneSuspense>
                        </TabsContent>
                     );
                  })}
               </Tabs>
            </CardDetail>
         )}
      </Skeleton>
   );
}
