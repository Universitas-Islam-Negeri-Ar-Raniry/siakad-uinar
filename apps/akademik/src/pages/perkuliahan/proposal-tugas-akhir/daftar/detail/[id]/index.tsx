import CardDetail from "@/components/card-detail";
import {
   appFormValues,
   endpoint,
   tabsMenusDetail,
   transformSubmitValues,
   type ProposalTugasAkhirDetailProps,
   type TabsMenuDetailValue,
} from "../../utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lazy, useCallback, useState } from "react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import CardAction from "./component/card-action";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Separator } from "@/components/ui/separator";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { isNotEmpty } from "@/lib/utils";
import KeputusanProposal from "./component/keputusan-proposal";

const Overview = lazy(() => import("./component/overview"));
const DataProposal = lazy(() => import("./component/data-proposal"));
const FormsBimbinganProposal = lazy(() =>
   import("./component/bimbingan-proposal/forms").then((module) => ({
      default: module.FormsBimbinganProposal,
   })),
);
const DosenPembimbing = lazy(() => import("./component/bimbingan-proposal/dosen-pembimbing"));
const SyaratUjian = lazy(() => import("./component/syarat-ujian"));

export default function Index() {
   const { id } = useParams();

   const [tabActive, setTabActive] = useState<TabsMenuDetailValue>("syarat-ujian");
   const [openForms, setOpenForms] = useState(true);

   const { content, isLoading } = useGetQueryDetail<ProposalTugasAkhirDetailProps>({
      id,
      endpoint,
   });

   const form = useAppForm({
      defaultValues: appFormValues(),
      onSubmit: ({ value }) => {
         const payload = transformSubmitValues(tabActive, value);
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      endpoint: `${endpoint}/${tabActive}`,
      form,
      redirect: false,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            setOpenForms(false);
            form.reset(appFormValues());
         }
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <Skeleton loading={isLoading} name="perkuliahan_proposal_tugas_akhir_daftar_detail">
         {isNotEmpty(content) && (
            <CardDetail
               title="Proposal Tugas Akhir"
               endpoint={endpoint}
               cardAction={
                  <CardAction
                     tabActive={tabActive as TabsMenuDetailValue}
                     setOpenForms={setOpenForms}
                     openForms={openForms}
                     handleSubmit={handleSubmit}
                     isPending={isPending}
                  />
               }
               fullRedirect={!openForms}
            >
               {content.status === "DIAJUKAN" && <KeputusanProposal id={String(id)} catatanSebelumnya={content.catatan} />}
               <Tabs defaultValue={tabActive} orientation="vertical" onValueChange={(key) => setTabActive(key as TabsMenuDetailValue)}>
                  <TabsList>
                     {tabsMenusDetail.map((item) => {
                        const Icon = item.icon;

                        return (
                           <TabsTrigger value={item.value} key={item.value}>
                              <Icon /> {item.label}
                           </TabsTrigger>
                        );
                     })}
                  </TabsList>
                  <TabsContent value="data-proposal">
                     <BoneSuspense name="perkuliahan_proposal_tugas_akhir_daftar_detail_data_proposal">
                        <DataProposal content={content} />
                     </BoneSuspense>
                  </TabsContent>
                  <TabsContent value="bimbingan-proposal">
                     <BoneSuspense name="perkuliahan_proposal_tugas_akhir_daftar_detail_overview">
                        <Overview content={content} />
                     </BoneSuspense>
                     <Separator className="mt-2" />
                     {openForms ? (
                        <BoneSuspense className="mt-4" name="perkuliahan_proposal_tugas_akhir_daftar_detail_forms_bimbingan_proposal">
                           <FormsBimbinganProposal form={form} content={content} />
                        </BoneSuspense>
                     ) : (
                        <BoneSuspense className="mt-4" name="data_table">
                           <DosenPembimbing content={content} tabActive={tabActive} />
                        </BoneSuspense>
                     )}
                  </TabsContent>
                  <TabsContent value="syarat-ujian">
                     <BoneSuspense name="perkuliahan_proposal_tugas_akhir_daftar_detail_overview">
                        <Overview content={content} />
                     </BoneSuspense>
                     <Separator className="mt-2" />
                     <BoneSuspense className="mt-4" name="data_table">
                        <SyaratUjian content={content} />
                     </BoneSuspense>
                  </TabsContent>
               </Tabs>
            </CardDetail>
         )}
      </Skeleton>
   );
}
