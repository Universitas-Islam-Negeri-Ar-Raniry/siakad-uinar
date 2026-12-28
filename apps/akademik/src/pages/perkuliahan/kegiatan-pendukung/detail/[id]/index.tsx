import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { appFormValuesDetail, DETAIL_TABS_MENUS, endpoint, transformValuePayload, type DetailTabsValueItems } from "../../utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lazy, useCallback, useState } from "react";
import type { KegiatanPendukung } from "@/lib/types/kegiatan_pendukung";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { refetchByMatcher } from "@/lib/utils";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const CardActions = lazy(() => import("./card-actions"));
const DataKegiatan = lazy(() => import("./data-kegiatan"));
const SebaranProdi = lazy(() => import("./sebaran-prodi"));
const FormsSebaranProdi = lazy(() =>
   import("./sebaran-prodi/forms").then((module) => ({
      default: module.FormsSebaranProdi,
   })),
);
const Peserta = lazy(() => import("./peserta"));
const FormPesertaAdd = lazy(() =>
   import("./peserta/forms-add").then((module) => ({
      default: module.FormPesertaAdd,
   })),
);
const FormPesertaEdit = lazy(() =>
   import("./peserta/forms-edit").then((module) => ({
      default: module.FormPesertaEdit,
   })),
);
const Pembimbing = lazy(() => import("./pembimbing"));
const FormPembimbingAdd = lazy(() =>
   import("./pembimbing/form-add").then((module) => ({
      default: module.FormPembimbingAdd,
   })),
);
const FormPembimbingEdit = lazy(() =>
   import("./pembimbing/form-edit").then((module) => ({
      default: module.FormPembimbingEdit,
   })),
);
const RincianKegiatan = lazy(() => import("./rincian-kegiatan"));
const FormRincianKegiatanAdd = lazy(() =>
   import("./rincian-kegiatan/form-add").then((module) => ({
      default: module.FormRincianKegiatanAdd,
   })),
);
const FormRincianKegiatanEdit = lazy(() =>
   import("./rincian-kegiatan/form-edit").then((module) => ({
      default: module.FormRincianKegiatanEdit,
   })),
);
const DetailRincianKegiatan = lazy(() => import("./rincian-kegiatan/detail"));

export default function Index() {
   const { id } = useParams();

   const [tabActive, setTabActive] = useState<DetailTabsValueItems>("rincian-kegiatan");
   const [openForms, setOpenForms] = useState<boolean>(false);
   const [detailID, setDetailID] = useState<string>("");
   const [openDetail, setOpenDetail] = useState<boolean>(false);

   const { content, isLoading } = useGetQueryDetail<KegiatanPendukung>({
      id,
      endpoint,
   });

   const form = useAppForm({
      defaultValues: appFormValuesDetail,
      onSubmit: ({ value }) => {
         onSubmit({ ...transformValuePayload(tabActive, value), id_kegiatan_pendukung: String(id) });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: detailID,
      form,
      endpoint: `${endpoint}/${tabActive}`,
      redirect: false,
      refetchQuery: [[endpoint]],
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            setOpenForms(false);
            Promise.all([
               refetchByMatcher(`${endpoint}/data-kegiatan/sebaran-prodi`),
               refetchByMatcher(`${endpoint}/peserta`),
               refetchByMatcher(`${endpoint}/pembimbing`),
               refetchByMatcher(`${endpoint}/rincian-kegiatan`),
            ]);
         }
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const handleClickTabChange = (key: DetailTabsValueItems) => {
      setTabActive(key);
      setOpenForms(false);
      setDetailID("");
      setOpenDetail(false);
   };

   return (
      <Skeleton loading={isLoading} name="perkuliahan_kegiatan_pendukung_detail">
         <CardDetail
            title="Kegiatan Pendukung"
            endpoint={endpoint}
            cardAction={
               <CardActions
                  tabActive={tabActive}
                  openForms={openForms}
                  setOpenForms={setOpenForms}
                  isPending={isPending}
                  handleSubmit={handleSubmit}
                  setDetailID={setDetailID}
                  openDetail={openDetail}
                  setOpenDetail={setOpenDetail}
               />
            }
            fullRedirect={!openForms && !openDetail}
         >
            <Tabs
               defaultValue={DETAIL_TABS_MENUS[3].value}
               orientation="vertical"
               onValueChange={(key) => handleClickTabChange(key as DetailTabsValueItems)}
            >
               <TabsList>
                  {DETAIL_TABS_MENUS.map((item) => (
                     <TabsTrigger value={item.value} key={item.value}>
                        <item.icon /> {item.label}
                     </TabsTrigger>
                  ))}
               </TabsList>
               <TabsContent className="p-2" value={tabActive}>
                  <BoneSuspense name="perkuliahan_kegiatan_pendukung_detail_data_kegiatan">
                     <DataKegiatan content={content} />
                  </BoneSuspense>
                  {(() => {
                     switch (tabActive) {
                        case "data-kegiatan":
                           return openForms ? (
                              <BoneSuspense name="perkuliahan_kegiatan_pendukung_detail_data_kegiatan_forms_sebaran_prodi" className="mt-4">
                                 <FormsSebaranProdi form={form} id_kegiatan_pendukung={String(id)} />
                              </BoneSuspense>
                           ) : (
                              <BoneSuspense name="perkuliahan_kegiatan_pendukung_detail_data_kegiatan_sebaran_prodi" className="mt-4">
                                 <SebaranProdi id_kegiatan_pendukung={String(id)} />
                              </BoneSuspense>
                           );
                        case "peserta":
                           return openForms ? (
                              detailID ? (
                                 <BoneSuspense name="perkuliahan_kegiatan_pendukung_detail_peserta_forms" className="mt-4">
                                    <FormPesertaEdit form={form} content={content} detailID={detailID} />
                                 </BoneSuspense>
                              ) : (
                                 <BoneSuspense name="perkuliahan_kegiatan_pendukung_detail_peserta_forms" className="mt-4">
                                    <FormPesertaAdd form={form} content={content} />
                                 </BoneSuspense>
                              )
                           ) : (
                              <BoneSuspense className="mt-4" name="data_table">
                                 <Peserta content={content} setDetailID={setDetailID} setOpenForms={setOpenForms} />
                              </BoneSuspense>
                           );
                        case "pembimbing":
                           return openForms ? (
                              detailID ? (
                                 <BoneSuspense className="mt-4" name="perkuliahan_kegiatan_pendukung_detail_pembimbing_forms">
                                    <FormPembimbingEdit form={form} detailID={detailID} />
                                 </BoneSuspense>
                              ) : (
                                 <BoneSuspense className="mt-4" name="perkuliahan_kegiatan_pendukung_detail_pembimbing_forms">
                                    <FormPembimbingAdd form={form} />
                                 </BoneSuspense>
                              )
                           ) : (
                              <BoneSuspense className="mt-4" name="data_table">
                                 <Pembimbing id_kegiatan_pendukung={String(id)} setDetailID={setDetailID} setOpenForms={setOpenForms} />
                              </BoneSuspense>
                           );
                        case "rincian-kegiatan":
                           return openForms ? (
                              detailID ? (
                                 <BoneSuspense className="mt-4" name="perkuliahan_kegiatan_pendukung_detail_rincian_kegiatan_forms">
                                    <FormRincianKegiatanEdit form={form} id_kegiatan_pendukung={String(id)} detailID={detailID} />
                                 </BoneSuspense>
                              ) : (
                                 <BoneSuspense className="mt-4" name="perkuliahan_kegiatan_pendukung_detail_rincian_kegiatan_forms">
                                    <FormRincianKegiatanAdd form={form} id_kegiatan_pendukung={String(id)} />
                                 </BoneSuspense>
                              )
                           ) : openDetail && detailID ? (
                              <BoneSuspense name="perkuliahan_kegiatan_pendukung_detail_rincian_kegiatan_detail" className="mt-4">
                                 <DetailRincianKegiatan detailID={String(detailID)} />
                              </BoneSuspense>
                           ) : (
                              <BoneSuspense className="mt-4" name="data_table">
                                 <RincianKegiatan
                                    setDetailID={setDetailID}
                                    setOpenForms={setOpenForms}
                                    id_kegiatan_pendukung={String(id)}
                                    setOpenDetail={setOpenDetail}
                                 />
                              </BoneSuspense>
                           );
                     }
                  })()}
               </TabsContent>
            </Tabs>
         </CardDetail>
      </Skeleton>
   );
}
