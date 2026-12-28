import CardDetail from "@/components/card-detail";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import type { AktivitasMbkm } from "@/lib/types/aktivitas_mbkm";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { lazy, useCallback, useState, type ReactNode } from "react";
import { useParams } from "react-router-dom";
import {
   DETAIL_TABS_MENU,
   defaultValuesMatakuliahKonversi,
   defaultValuesPembimbing,
   endpoint,
   endpointMatakuliahKonversi,
   endpointPembimbing,
   transformPayloadMatakuliahKonversi,
   transformPayloadPembimbing,
   type DetailTabsMenu,
} from "../../utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { switchCase } from "@/lib/utils";
import CardActions from "./card-actions";

const DataAktivitas = lazy(() => import("./component/data-aktivitas"));
const InstansiTujuan = lazy(() => import("./component/instansi-tujuan"));
const RincianAktivitas = lazy(() => import("./component/rincian-aktivitas"));
const Overview = lazy(() => import("./component/overview"));
const MatakuliahKonversi = lazy(() => import("./component/matakuliah-konversi"));
const Pembimbing = lazy(() => import("./component/pembimbing"));

export default function Index() {
   const { id } = useParams();

   const [currentTab, setCurrentTab] = useState<DetailTabsMenu>("detail-aktivitas");
   // Saat `npx boneyard-js build`, form dibuka otomatis agar skeleton form ikut terekam.
   const [openForms, setOpenForms] = useState<boolean>(
      () => typeof window !== "undefined" && (window as { __BONEYARD_BUILD?: boolean }).__BONEYARD_BUILD === true,
   );
   const [detailID, setDetailID] = useState<string>("");

   const { content, isLoading } = useGetQueryDetail<AktivitasMbkm>({
      id,
      endpoint,
   });

   const formMatakuliahKonversi = useAppForm({
      defaultValues: defaultValuesMatakuliahKonversi,
      onSubmit: ({ value }) => {
         onSubmitMatakuliahKonversi(transformPayloadMatakuliahKonversi(value, String(id)));
      },
   });

   const formPembimbing = useAppForm({
      defaultValues: defaultValuesPembimbing,
      onSubmit: ({ value }) => {
         onSubmitPembimbing(transformPayloadPembimbing(value, String(id)));
      },
   });

   const handleClose = useCallback(() => {
      formMatakuliahKonversi.reset(defaultValuesMatakuliahKonversi);
      formPembimbing.reset(defaultValuesPembimbing);
      setDetailID("");
      setOpenForms(false);
   }, [formMatakuliahKonversi, formPembimbing]);

   const { onSubmit: onSubmitMatakuliahKonversi, isPending: isPendingMatakuliahKonversi } = useSubmitData({
      form: formMatakuliahKonversi,
      endpoint: endpointMatakuliahKonversi,
      redirect: false,
      refetchQuery: [[endpointMatakuliahKonversi]],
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
      const activeForm = currentTab === "pembimbing" ? formPembimbing : formMatakuliahKonversi;
      resetServerErrors(activeForm);
      await activeForm.handleSubmit();
   }, [currentTab, formMatakuliahKonversi, formPembimbing]);

   const handleEdit = useCallback((detail_id: string) => {
      setDetailID(detail_id);
      setOpenForms(true);
   }, []);

   const handleTabChange = (key: DetailTabsMenu) => {
      setCurrentTab(key);
      handleClose();
   };

   return (
      <Skeleton loading={isLoading} name="aktivitas_mbkm_detail">
         <CardDetail
            title="Aktivitas MBKM"
            endpoint={endpoint}
            fullRedirect={!openForms}
            cardAction={
               <CardActions
                  currentTab={currentTab}
                  openForms={openForms}
                  isPending={currentTab === "pembimbing" ? isPendingPembimbing : isPendingMatakuliahKonversi}
                  onOpenForms={() => setOpenForms(true)}
                  onClose={handleClose}
                  onSubmit={handleSubmit}
               />
            }
         >
            <Tabs defaultValue={currentTab} orientation="vertical" onValueChange={(key) => handleTabChange(key as DetailTabsMenu)}>
               <TabsList>
                  {DETAIL_TABS_MENU.map((item) => {
                     return (
                        <TabsTrigger key={item.value} value={item.value}>
                           <item.icon /> {item.label}
                        </TabsTrigger>
                     );
                  })}
               </TabsList>
               <TabsContent value={currentTab} className="p-2">
                  {switchCase<DetailTabsMenu, ReactNode>(
                     currentTab,
                     {
                        "detail-aktivitas": (
                           <>
                              <BoneSuspense name="aktivitas_mbkm_detail_data_aktivitas">
                                 <DataAktivitas content={content} />
                              </BoneSuspense>
                              <BoneSuspense className="mt-4" name="aktivitas_mbkm_detail_instansi_tujuan">
                                 <InstansiTujuan content={content} />
                              </BoneSuspense>
                              <BoneSuspense className="mt-4" name="aktivitas_mbkm_detail_rincian_aktivitas">
                                 <RincianAktivitas content={content} />
                              </BoneSuspense>
                           </>
                        ),
                        "matakuliah-konversi": (
                           <>
                              <BoneSuspense name="aktivitas_mbkm_detail_overview">
                                 <Overview content={content} />
                              </BoneSuspense>
                              <BoneSuspense className="mt-4" name="data_table">
                                 <MatakuliahKonversi form={formMatakuliahKonversi} id_aktivitas_mbkm={String(id)} openForms={openForms} />
                              </BoneSuspense>
                           </>
                        ),
                        pembimbing: (
                           <>
                              <BoneSuspense name="aktivitas_mbkm_detail_overview">
                                 <Overview content={content} />
                              </BoneSuspense>
                              <BoneSuspense className="mt-4" name="data_table">
                                 <Pembimbing
                                    form={formPembimbing}
                                    id_aktivitas_mbkm={String(id)}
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
