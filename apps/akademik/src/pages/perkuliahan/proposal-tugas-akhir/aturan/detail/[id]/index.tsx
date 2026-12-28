import CardDetail from "@/components/card-detail";
import {
   appFormValues,
   detailTabLists,
   endpoint,
   transformDefaultValues,
   type DetailAturanProposalProps,
   type TabsMenuDetailValue,
} from "../../utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lazy, useCallback, useState } from "react";
import { useParams } from "react-router-dom";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import CardAction from "./component/card-action";
import { isNotEmpty, refetchByMatcher } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const DetailSettings = lazy(() => import("./component/detail-settings"));
const DetailTahap = lazy(() => import("./component/detail-tahap"));
const FormDetailTahap = lazy(() =>
   import("./component/detail-tahap/forms").then((module) => ({
      default: module.FormDetailTahap,
   })),
);
const FormEditDetailTahap = lazy(() =>
   import("./component/detail-tahap/edit-forms").then((module) => ({
      default: module.FormEditDetailTahap,
   })),
);
const SyaratProposalIndex = lazy(() =>
   import("./component/syarat-proposal/index").then((module) => ({
      default: module.SyaratProposalIndex,
   })),
);

export default function Index() {
   const { id } = useParams();

   const [tabActive, setTabActive] = useState<TabsMenuDetailValue>("detail-settings");
   const [openForms, setOpenForms] = useState<boolean>(false);
   const [IDEdit, setIDEdit] = useState<string>("");

   const { content, isLoading } = useGetQueryDetail<DetailAturanProposalProps>({
      endpoint,
      id,
   });

   const form = useAppForm({
      defaultValues: appFormValues,
      onSubmit: ({ value }) => {
         onSubmit(
            transformDefaultValues(tabActive, {
               ...value,
               id_aturan_proposal: String(id),
            }),
         );
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: IDEdit,
      form,
      redirect: false,
      endpoint: `${endpoint}/${tabActive}`,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            setOpenForms(false);
            form.reset(appFormValues);

            Promise.all([
               refetchByMatcher(`${endpoint}/${tabActive}/${id}`),
               refetchByMatcher(`${endpoint}/${tabActive}`),
               refetchByMatcher(endpoint),
            ]);
         }
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <Skeleton loading={isLoading} name="perkuliahan_proposal_tugas_akhir_aturan_detail">
         {isNotEmpty(content) && (
            <CardDetail
               title="Pengaturan Tahap dan Syarat Ujian"
               endpoint={endpoint}
               cardAction={
                  <CardAction
                     openForms={openForms}
                     setOpenForms={setOpenForms}
                     isPending={isPending}
                     handleSubmit={handleSubmit}
                     tabActive={tabActive}
                     setIDEdit={setIDEdit}
                     jumlah_detail_tahap={content?._count?.tahap_aturan_proposal}
                  />
               }
               fullRedirect={!openForms}
            >
               <Tabs
                  defaultValue={tabActive}
                  orientation="vertical"
                  onValueChange={(key) => {
                     setTabActive(key as TabsMenuDetailValue);
                     setOpenForms(false);
                     setIDEdit("");
                  }}
               >
                  <TabsList>
                     {detailTabLists.map((item) => (
                        <TabsTrigger value={item.value} key={item.value}>
                           <item.icon /> {item.label}
                        </TabsTrigger>
                     ))}
                  </TabsList>
                  <TabsContent value="detail-settings" className="p-2">
                     <BoneSuspense name="perkuliahan_proposal_tugas_akhir_aturan_detail_detail_settings">
                        <DetailSettings content={content} />
                     </BoneSuspense>
                  </TabsContent>
                  <TabsContent value="detail-tahap" className="p-2">
                     <BoneSuspense name="perkuliahan_proposal_tugas_akhir_aturan_detail_detail_settings">
                        <DetailSettings content={content} />
                     </BoneSuspense>
                     {openForms ? (
                        IDEdit ? (
                           <BoneSuspense className="mt-4" name="perkuliahan_proposal_tugas_akhir_aturan_detail_form_detail_tahap">
                              <FormEditDetailTahap form={form} IDEdit={IDEdit} id_aturan_proposal={String(id)} />
                           </BoneSuspense>
                        ) : (
                           <BoneSuspense className="mt-4" name="perkuliahan_proposal_tugas_akhir_aturan_detail_form_detail_tahap">
                              <FormDetailTahap form={form} />
                           </BoneSuspense>
                        )
                     ) : (
                        <BoneSuspense className="mt-4" name="data_table">
                           <DetailTahap id_aturan_proposal={String(id)} setOpenForms={setOpenForms} setIDEdit={setIDEdit} />
                        </BoneSuspense>
                     )}
                  </TabsContent>
                  <TabsContent value="syarat-proposal" className="p-2">
                     <BoneSuspense name="perkuliahan_proposal_tugas_akhir_aturan_detail_detail_settings">
                        <DetailSettings content={content} />
                     </BoneSuspense>
                     <Separator className="mt-2" />
                     <BoneSuspense className="mt-4" name="perkuliahan_proposal_tugas_akhir_aturan_detail_syarat_proposal">
                        <SyaratProposalIndex
                           form={form}
                           id_aturan_proposal={String(id)}
                           setOpenForms={setOpenForms}
                           openForms={openForms}
                           setIDEdit={setIDEdit}
                           IDEdit={IDEdit}
                        />
                     </BoneSuspense>
                  </TabsContent>
               </Tabs>
            </CardDetail>
         )}
      </Skeleton>
   );
}
