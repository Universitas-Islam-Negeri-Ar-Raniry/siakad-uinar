import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { appFormsValues, DETAIL_TABS_MENU, endpoint, TAB_OPERATOR, transformPayloadSubmit, type ParamsTabsActive } from "../../utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lazy, useCallback, useState } from "react";
import { useIsOperator } from "@/lib/akses-operator";
import type { TugasAkhir } from "@/lib/types/tugas_akhir";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import CardActions from "./component/card-actions";
import { createFormData } from "@/hooks/create-formdata";
import { usePostFileMutation } from "@/hooks/use-post-file-mutation";
import { gooeyToast } from "@/components/ui/goey-toaster";
import { isNotEmpty, refetchByMatcher } from "@/lib/utils";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const Overview = lazy(() => import("./component/overview"));
const Detail = lazy(() => import("./component/detail"));
const DaftarPembimbing = lazy(() => import("./component/pembimbing"));
const FormsAddPembimbing = lazy(() =>
   import("./component/pembimbing/forms-add").then((module) => ({
      default: module.FormsAddPembimbing,
   })),
);
const FormsEditPembimbing = lazy(() =>
   import("./component/pembimbing/forms-edit").then((module) => ({
      default: module.FormsEditPembimbing,
   })),
);
const Bimbingan = lazy(() => import("./component/bimbingan"));
const FormsAddBimbingan = lazy(() =>
   import("./component/bimbingan/forms-add").then((module) => ({
      default: module.FormsAddBimbingan,
   })),
);
const FormsEditBimbingan = lazy(() =>
   import("./component/bimbingan/forms-edit").then((module) => ({
      default: module.FormsEditBimbingan,
   })),
);
const DetailBimbingan = lazy(() => import("./component/bimbingan/detail"));
const SyaratUjian = lazy(() => import("./component/syarat-ujian"));
const JadwalUjian = lazy(() => import("./component/jadwal-ujian"));
const PeringatanSyarat = lazy(() => import("./component/jadwal-ujian/peringatan-syarat"));
const FormsAddJadwalUjian = lazy(() =>
   import("./component/jadwal-ujian/forms-add").then((module) => ({
      default: module.FormsAddJadwalUjian,
   })),
);
const FormsEditJadwalUjian = lazy(() =>
   import("./component/jadwal-ujian/forms-edit").then((module) => ({
      default: module.FormsEditJadwalUjian,
   })),
);
const DetailJadwalUjian = lazy(() => import("./component/jadwal-ujian/detail"));
const NilaiAkhir = lazy(() => import("./component/nilai-akhir"));
const FormsNilaiAkhir = lazy(() =>
   import("./component/nilai-akhir/forms").then((module) => ({
      default: module.FormsNilaiAkhir,
   })),
);

export default function Index() {
   const { id } = useParams();
   const isOperator = useIsOperator();
   const daftarTab = isOperator ? DETAIL_TABS_MENU.filter((item) => TAB_OPERATOR.includes(item.value)) : DETAIL_TABS_MENU;

   const [tabActive, setTabActive] = useState<ParamsTabsActive>("detail");
   const [openForms, setOpenForms] = useState<boolean>(false);
   const [detailID, setDetailID] = useState<string>("");
   const [openDetail, setOpenDetail] = useState<boolean>(false);

   const { content, isLoading } = useGetQueryDetail<TugasAkhir & { total_sks_lulus: number }>({
      id,
      endpoint,
   });

   const form = useAppForm({
      defaultValues: appFormsValues,
      onSubmit: ({ value }) => {
         const payload = transformPayloadSubmit(tabActive, value);
         onSubmit({ ...payload, id_tugas_akhir: String(id) });
      },
   });

   const { mutate: mutateUploadFileLampiranBimbingan, isPending: isPendingUpload } = usePostFileMutation(
      `${endpoint}/bimbingan/upload-file-lampiran`,
   );

   const { onSubmit, isPending } = useSubmitData({
      id: detailID,
      form,
      endpoint: `${endpoint}/${tabActive}`,
      redirect: false,
      onSuccessCallback: (res) => {
         const { success, data } = res;
         if (!success) {
            return;
         }

         const closeForms = async () => {
            form.reset({ ...appFormsValues, id_tugas_akhir: String(id) }, { keepDefaultValues: true });
            setOpenForms(false);

            await Promise.all([
               refetchByMatcher(`${endpoint}`),
               refetchByMatcher(`${endpoint}/${tabActive}`),
               refetchByMatcher(`${endpoint}/${id}`),
            ]);
         };

         const fileLampiran = form.getFieldValue("file_lampiran");

         if (!fileLampiran) {
            closeForms();
            return;
         }

         const formData = createFormData({
            id_konsultasi_bimbingan_ta: data?.id_konsultasi_bimbingan_ta,
            file_lampiran: fileLampiran,
         });

         // Form baru ditutup & direset setelah proses unggah lampiran selesai.
         mutateUploadFileLampiranBimbingan(formData, {
            onError: (error) => gooeyToast.error(error?.message || "Gagal mengunggah lampiran."),
            onSettled: closeForms,
         });
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <Skeleton loading={isLoading} name="perkuliahan_data_tugas_akhir_daftar_detail">
         {isNotEmpty(content) && (
            <CardDetail
               title="Tugas Akhir Mahasiswa"
               endpoint={endpoint}
               fullRedirect={!openForms && !openDetail}
               cardAction={
                  <CardActions
                     isOperator={isOperator}
                     tabActive={tabActive}
                     handleSubmit={handleSubmit}
                     isPending={isPending || isPendingUpload}
                     openForms={openForms}
                     setOpenForms={setOpenForms}
                     setDetailID={setDetailID}
                     setOpenDetail={setOpenDetail}
                     openDetail={openDetail}
                  />
               }
            >
               <Tabs
                  defaultValue={DETAIL_TABS_MENU?.[0]?.value}
                  orientation="vertical"
                  onValueChange={(key) => setTabActive(key as ParamsTabsActive)}
               >
                  <TabsList>
                     {daftarTab.map((item) => (
                        <TabsTrigger key={item.value} value={item.value}>
                           <item.icon /> {item.label}
                        </TabsTrigger>
                     ))}
                  </TabsList>
                  {daftarTab.map((item) => {
                     return (
                        <TabsContent key={item.value} value={item.value} className="p-2">
                           {tabActive !== "detail" && (
                              <BoneSuspense name="perkuliahan_data_tugas_akhir_daftar_detail_overview">
                                 <Overview contentDetail={content} />
                              </BoneSuspense>
                           )}
                           {(() => {
                              switch (item.value) {
                                 case "detail":
                                    return (
                                       <BoneSuspense name="perkuliahan_data_tugas_akhir_daftar_detail_detail">
                                          <Detail contentDetail={content} />
                                       </BoneSuspense>
                                    );
                                 case "pembimbing":
                                    return openForms ? (
                                       detailID ? (
                                          <BoneSuspense name="perkuliahan_data_tugas_akhir_daftar_detail_pembimbing_forms">
                                             <FormsEditPembimbing form={form} detailID={detailID} />
                                          </BoneSuspense>
                                       ) : (
                                          <BoneSuspense name="perkuliahan_data_tugas_akhir_daftar_detail_pembimbing_forms">
                                             <FormsAddPembimbing form={form} />
                                          </BoneSuspense>
                                       )
                                    ) : (
                                       <BoneSuspense name="data_table">
                                          <DaftarPembimbing
                                             id_tugas_akhir={String(id)}
                                             setDetailID={setDetailID}
                                             setOpenForms={setOpenForms}
                                          />
                                       </BoneSuspense>
                                    );
                                 case "bimbingan":
                                    return openForms ? (
                                       detailID ? (
                                          <BoneSuspense name="perkuliahan_data_tugas_akhir_daftar_detail_component_bimbingan_forms">
                                             <FormsEditBimbingan form={form} detailID={detailID} id_tugas_akhir={String(id)} />
                                          </BoneSuspense>
                                       ) : (
                                          <BoneSuspense name="perkuliahan_data_tugas_akhir_daftar_detail_component_bimbingan_forms">
                                             <FormsAddBimbingan form={form} id_tugas_akhir={String(id)} />
                                          </BoneSuspense>
                                       )
                                    ) : openDetail && detailID ? (
                                       <BoneSuspense name="perkuliahan_data_tugas_akhir_daftar_detail_component_bimbingan_detail">
                                          <DetailBimbingan detailID={detailID} />
                                       </BoneSuspense>
                                    ) : (
                                       <BoneSuspense name="data_table">
                                          <Bimbingan
                                             id_tugas_akhir={String(id)}
                                             setOpenForms={setOpenForms}
                                             setDetailID={setDetailID}
                                             setOpenDetail={setOpenDetail}
                                          />
                                       </BoneSuspense>
                                    );
                                 case "syarat-ujian":
                                    return (
                                       <BoneSuspense name="data_table">
                                          <SyaratUjian contentDetail={content} />
                                       </BoneSuspense>
                                    );
                                 case "jadwal-ujian":
                                    return openForms ? (
                                       <BoneSuspense name="perkuliahan_data_tugas_akhir_daftar_detail_component_jadwal_ujian_forms">
                                          <PeringatanSyarat contentDetail={content} />
                                          {detailID ? (
                                             <FormsEditJadwalUjian form={form} detailID={detailID} />
                                          ) : (
                                             <FormsAddJadwalUjian form={form} detailContent={content} />
                                          )}
                                       </BoneSuspense>
                                    ) : openDetail && detailID ? (
                                       <BoneSuspense name="perkuliahan_data_tugas_akhir_daftar_detail_component_jadwal_ujian_detail">
                                          <DetailJadwalUjian detailID={detailID} />
                                       </BoneSuspense>
                                    ) : (
                                       <BoneSuspense name="data_table">
                                          <JadwalUjian
                                             contentDetail={content}
                                             setOpenDetail={setOpenDetail}
                                             setDetailID={setDetailID}
                                             setOpenForms={setOpenForms}
                                          />
                                       </BoneSuspense>
                                    );
                                 case "nilai-akhir":
                                    return openForms ? (
                                       <BoneSuspense name="data_table">
                                          <FormsNilaiAkhir form={form} contentDetail={content} />
                                       </BoneSuspense>
                                    ) : (
                                       <BoneSuspense name="data_table">
                                          <NilaiAkhir contentDetail={content} />
                                       </BoneSuspense>
                                    );
                                 default:
                                    return null;
                              }
                           })()}
                        </TabsContent>
                     );
                  })}
               </Tabs>
            </CardDetail>
         )}
      </Skeleton>
   );
}
