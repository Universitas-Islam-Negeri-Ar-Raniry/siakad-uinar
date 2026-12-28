import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import {
   defaultValuesPembimbing,
   detailTabsMenus,
   endpoint,
   endpointPembimbing,
   transformPayloadPembimbing,
   type DetailTabsMenu,
} from "../../utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lazy, useCallback, useState, type ReactNode } from "react";
import { switchCase } from "@/lib/utils";
import type { LowonganMbkm } from "@/lib/types/lowongan_mbkm";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import CardActions from "./card-actions";

const DetailAktivitas = lazy(() => import("./component/detail-aktivitas"));
const Pembimbing = lazy(() => import("./component/pembimbing"));
const Overview = lazy(() => import("./component/overview"));

export default function Index() {
   const { id } = useParams();

   const [currentTab, setCurrentTab] = useState<DetailTabsMenu>("pembimbing");
   // Saat `npx boneyard-js build`, form dibuka otomatis agar skeleton form ikut terekam.
   const [openForms, setOpenForms] = useState<boolean>(
      () => typeof window !== "undefined" && (window as { __BONEYARD_BUILD?: boolean }).__BONEYARD_BUILD === true,
   );
   const [detailID, setDetailID] = useState<string>("");

   const { content, isLoading } = useGetQueryDetail<LowonganMbkm>({
      id,
      endpoint,
   });

   const formPembimbing = useAppForm({
      defaultValues: defaultValuesPembimbing,
      onSubmit: ({ value }) => {
         onSubmitPembimbing(transformPayloadPembimbing(value, String(id)));
      },
   });

   const handleClose = useCallback(() => {
      formPembimbing.reset(defaultValuesPembimbing);
      setDetailID("");
      setOpenForms(false);
   }, [formPembimbing]);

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
      resetServerErrors(formPembimbing);
      await formPembimbing.handleSubmit();
   }, [formPembimbing]);

   const handleEdit = useCallback((detail_id: string) => {
      setDetailID(detail_id);
      setOpenForms(true);
   }, []);

   const handleTabChange = (key: DetailTabsMenu) => {
      setCurrentTab(key);
      handleClose();
   };

   return (
      <Skeleton loading={isLoading} name="penawaran_mbkm_lowongan_detail">
         <CardDetail
            title="Lowongan MBKM"
            endpoint={endpoint}
            fullRedirect={!openForms}
            cardAction={
               <CardActions
                  currentTab={currentTab}
                  openForms={openForms}
                  isPending={isPendingPembimbing}
                  onOpenForms={() => setOpenForms(true)}
                  onClose={handleClose}
                  onSubmit={handleSubmit}
               />
            }
         >
            <Tabs defaultValue={currentTab} orientation="vertical" onValueChange={(key) => handleTabChange(key as DetailTabsMenu)}>
               <TabsList>
                  {detailTabsMenus.map((item) => {
                     return (
                        <TabsTrigger key={item.value} value={item.value}>
                           <item.icon /> {item.label}
                        </TabsTrigger>
                     );
                  })}
               </TabsList>
               <TabsContent className="p-2" value={currentTab}>
                  {switchCase<DetailTabsMenu, ReactNode>(
                     currentTab,
                     {
                        "detail-aktivitas": (
                           <BoneSuspense name="penawaran_mbkm_lowongan_detail_detail_aktivitas">
                              <DetailAktivitas content={content} />
                           </BoneSuspense>
                        ),
                        pembimbing: (
                           <>
                              <BoneSuspense name="penawaran_mbkm_lowongan_detail_overview">
                                 <Overview content={content} />
                              </BoneSuspense>
                              <BoneSuspense className="mt-4" name="data_table">
                                 <Pembimbing
                                    form={formPembimbing}
                                    id_lowongan_mbkm={String(id)}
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
