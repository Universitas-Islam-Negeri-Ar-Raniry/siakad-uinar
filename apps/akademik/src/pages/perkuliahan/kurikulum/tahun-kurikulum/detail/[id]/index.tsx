import CardDetail from "@/components/card-detail";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { defaultValues, tabsMenus } from "../../utils";
import { lazy, useCallback, useState } from "react";
import type { TingkatPend } from "@/lib/types/tingkat_pend";
import { useSelectOptions } from "@/lib/utils";
import { GraduationCap } from "lucide-react";
import type { TahunKurikulum } from "@/lib/types/tahun_kurikulum";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const endpoint = "/perkuliahan/kurikulum/tahun-kurikulum";
const sectionEndpointMap = {
   "tahun-kurikulum": `${endpoint}/obe`,
} as const;

const Overview = lazy(() => import("./overview"));
const CardActions = lazy(() => import("./component/card-actions"));

export default function Index() {
   const { id } = useParams();

   const [tabActive, setTabActive] = useState<string>("tahun-kurikulum");
   const [editForms, setEditForms] = useState<boolean>(false);

   const clearState = () => {
      setEditForms(false);
   };

   const form = useAppForm({
      defaultValues: defaultValues,
      onSubmit: ({ value }) => {
         onSubmit(value);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      endpoint: sectionEndpointMap[tabActive as keyof typeof sectionEndpointMap],
      redirect: false,
      refetchQuery: [[`${sectionEndpointMap[tabActive as keyof typeof sectionEndpointMap]}/${id}`]],
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            clearState();
         }
      },
   });

   const { content, isLoading } = useGetQueryDetail({
      id,
      endpoint,
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<{
      tingkat_pend: TingkatPend[];
   }>({
      endpoint,
      id: "options",
   });

   const optionsTingkatPend = useSelectOptions(contentOptions.tingkat_pend, "id", "jenjang.keterangan");

   return (
      <Skeleton loading={isLoading || isLoadingOptions || !id} name="perkuliahan_kurikulum_tahun_kurikulum_detail">
         <CardDetail
            title="Tahun Kurikulum"
            endpoint={endpoint}
            fullRedirect={!editForms}
            cardAction={
               <CardActions
                  tabActive={tabActive}
                  editForms={editForms}
                  isPending={isPending}
                  setEditForms={setEditForms}
                  handleSubmit={handleSubmit}
               />
            }
         >
            <FieldSet>
               <FieldGroup className="gap-3">
                  <Tabs
                     defaultValue={tabActive}
                     value={tabActive}
                     className="flex w-full"
                     orientation="vertical"
                     onValueChange={(key) => setTabActive(key)}
                  >
                     <TabsList>
                        {tabsMenus.map((item) => (
                           <TabsTrigger key={item.value} value={item.value} disabled={item?.disabled}>
                              <item.icon /> {item.label}
                           </TabsTrigger>
                        ))}
                        {optionsTingkatPend.map((item) => (
                           <TabsTrigger key={item.value} value={item.value}>
                              <GraduationCap /> {item.label}
                           </TabsTrigger>
                        ))}
                     </TabsList>
                     {tabsMenus.map((item) => {
                        const Component = item.component;

                        return Component ? (
                           <TabsContent value={item.value} key={item.value} className="flex-1 p-2">
                              <BoneSuspense name="perkuliahan_kurikulum_tahun_kurikulum_detail_overview">
                                 <Overview content={content as TahunKurikulum} />
                              </BoneSuspense>
                              <BoneSuspense className="mt-4" name="data_table">
                                 <Component id={String(id)} endpoint={endpoint} form={form} editForms={editForms} />
                              </BoneSuspense>
                           </TabsContent>
                        ) : null;
                     })}
                  </Tabs>
               </FieldGroup>
            </FieldSet>
         </CardDetail>
      </Skeleton>
   );
}
