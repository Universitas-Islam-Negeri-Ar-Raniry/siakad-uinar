import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import {
   defaultValuesPembimbing,
   defaultValuesPosisiPekerjaan,
   detailTabs,
   endpoint,
   endpointPembimbing,
   endpointPosisiPekerjaan,
   transformPayloadPembimbing,
   transformPayloadPosisiPekerjaan,
   type DetailTabValue,
} from "../../utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lazy, useCallback, useState, type ReactNode } from "react";
import { switchCase } from "@/lib/utils";
import type { Instansi } from "@/lib/types/instansi";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import CardActions from "./card-actions";

const Overview = lazy(() => import("./component/overview"));
const DetailMitra = lazy(() => import("./component/detail-mitra"));
const PosisiPekerjaan = lazy(() => import("./component/posisi-pekerjaan"));
const Pembimbing = lazy(() => import("./component/pembimbing"));

export default function Index() {
   const { id } = useParams();

   const [currentTab, setCurrentTab] = useState<DetailTabValue>("detail-mitra");
   // Saat `npx boneyard-js build`, form dibuka otomatis agar skeleton form ikut terekam.
   const [openForms, setOpenForms] = useState<boolean>(
      () => typeof window !== "undefined" && (window as { __BONEYARD_BUILD?: boolean }).__BONEYARD_BUILD === true,
   );
   const [detailID, setDetailID] = useState<string>("");

   const { content, isLoading } = useGetQueryDetail<Instansi>({
      id,
      endpoint,
   });

   const form = useAppForm({
      defaultValues: defaultValuesPosisiPekerjaan,
      onSubmit: ({ value }) => {
         onSubmit(transformPayloadPosisiPekerjaan(value, String(id)));
      },
   });

   const formPembimbing = useAppForm({
      defaultValues: defaultValuesPembimbing,
      onSubmit: ({ value }) => {
         onSubmitPembimbing(transformPayloadPembimbing(value, String(id)));
      },
   });

   const handleClose = useCallback(() => {
      form.reset(defaultValuesPosisiPekerjaan);
      formPembimbing.reset(defaultValuesPembimbing);
      setDetailID("");
      setOpenForms(false);
   }, [form, formPembimbing]);

   const { onSubmit, isPending } = useSubmitData({
      id: detailID || undefined,
      form,
      endpoint: endpointPosisiPekerjaan,
      redirect: false,
      refetchQuery: [[endpointPosisiPekerjaan], [`${endpointPosisiPekerjaan}/${detailID}`]],
      onSuccessCallback: ({ success }) => {
         if (success) handleClose();
      },
   });

   const { onSubmit: onSubmitPembimbing, isPending: isPendingPembimbing } = useSubmitData({
      id: detailID || undefined,
      form: formPembimbing,
      endpoint: endpointPembimbing,
      redirect: false,
      refetchQuery: [[endpointPembimbing], [`${endpointPembimbing}/${detailID}`]],
      onSuccessCallback: ({ success }) => {
         if (success) handleClose();
      },
   });

   const handleSubmit = useCallback(async () => {
      const activeForm = currentTab === "pembimbing" ? formPembimbing : form;
      resetServerErrors(activeForm);
      await activeForm.handleSubmit();
   }, [currentTab, form, formPembimbing]);

   const handleEdit = useCallback((detail_id: string) => {
      setDetailID(detail_id);
      setOpenForms(true);
   }, []);

   const handleTabChange = (key: DetailTabValue) => {
      setCurrentTab(key);
      handleClose();
   };

   return (
      <Skeleton loading={isLoading} name="data_pelengkap_mitra_daftar_mitra_detail">
         <CardDetail
            title="Daftar Mitra"
            endpoint={endpoint}
            fullRedirect={!openForms}
            cardAction={
               <CardActions
                  currentTab={currentTab}
                  openForms={openForms}
                  isPending={currentTab === "pembimbing" ? isPendingPembimbing : isPending}
                  onOpenForms={() => setOpenForms(true)}
                  onClose={handleClose}
                  onSubmit={handleSubmit}
               />
            }
         >
            <Tabs defaultValue={currentTab} orientation="vertical" onValueChange={(key) => handleTabChange(key as DetailTabValue)}>
               <TabsList>
                  {detailTabs.map((item) => {
                     return (
                        <TabsTrigger value={item.value} key={item.value}>
                           <item.icon /> {item.label}
                        </TabsTrigger>
                     );
                  })}
               </TabsList>
               <TabsContent value={currentTab} className="p-2">
                  {switchCase<DetailTabValue, ReactNode>(
                     currentTab,
                     {
                        "detail-mitra": (
                           <BoneSuspense name="data_pelengkap_mitra_daftar_mitra_detail_detail_mitra">
                              <DetailMitra content={content} />
                           </BoneSuspense>
                        ),
                        "posisi-pekerjaan": (
                           <>
                              <BoneSuspense name="data_pelengkap_mitra_daftar_mitra_detail_overview">
                                 <Overview content={content} />
                              </BoneSuspense>
                              <BoneSuspense className="mt-4" name="data_table">
                                 <PosisiPekerjaan
                                    form={form}
                                    id_instansi={String(id)}
                                    openForms={openForms}
                                    detailID={detailID}
                                    onEdit={handleEdit}
                                 />
                              </BoneSuspense>
                           </>
                        ),
                        pembimbing: (
                           <>
                              <BoneSuspense name="data_pelengkap_mitra_daftar_mitra_detail_overview">
                                 <Overview content={content} />
                              </BoneSuspense>
                              <BoneSuspense className="mt-4" name="data_table">
                                 <Pembimbing
                                    form={formPembimbing}
                                    id_instansi={String(id)}
                                    openForms={openForms}
                                    detailID={detailID}
                                    onEdit={handleEdit}
                                 />
                              </BoneSuspense>
                           </>
                        ),
                     },
                     null,
                  )}
               </TabsContent>
            </Tabs>
         </CardDetail>
      </Skeleton>
   );
}
