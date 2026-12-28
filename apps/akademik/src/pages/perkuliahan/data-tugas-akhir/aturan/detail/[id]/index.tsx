import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { appFormsValuesDetail, endpoint, TAB_DETAIL_MENU_ITEMS, transformAppFormValues, type TabsActive } from "../../utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lazy, useCallback, useState } from "react";
import type { AturanTugasAkhir } from "@/lib/types/aturan_tugas_akhir";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { isNotEmpty, refetchByMatcher } from "@/lib/utils";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const CardActions = lazy(() => import("./component/card-actions"));
const DetailKonfigurasi = lazy(() => import("./component/detail-konfigurasi"));
const FormsAddDetailTahap = lazy(() =>
   import("./component/detail-tahap/forms-add").then((module) => ({
      default: module.FormsAddDetailTahap,
   })),
);
const FormsEditDetailTahap = lazy(() =>
   import("./component/detail-tahap/forms-edit").then((module) => ({
      default: module.FormsEditDetailTahap,
   })),
);
const DetailTahap = lazy(() => import("./component/detail-tahap"));
const SyaratTugasAkhir = lazy(() =>
   import("./component/syarat-tugas-akhir/index").then((module) => ({
      default: module.SyaratTugasAkhir,
   })),
);
const FormKomposisiNilai = lazy(() =>
   import("./component/komposisi-nilai/form").then((module) => ({
      default: module.FormKomposisiNilai,
   })),
);
const KomposisiNilai = lazy(() => import("./component/komposisi-nilai"));

export default function Index() {
   const { id } = useParams();

   const [tabActive, setTabActive] = useState<TabsActive>("detail-konfigurasi");
   const [openForms, setOpenForms] = useState<boolean>(false);
   const [detailID, setDetailID] = useState<string>("");

   const handleResetForms = () => {
      setOpenForms(false);
      setDetailID("");
   };

   const { content, isLoading } = useGetQueryDetail<AturanTugasAkhir>({
      id,
      endpoint,
   });

   const form = useAppForm({
      defaultValues: appFormsValuesDetail,
      onSubmit: ({ value }) => {
         const payload = { ...transformAppFormValues(tabActive, value), id_aturan_tugas_akhir: String(id) };
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: detailID,
      form,
      endpoint: `${endpoint}/${tabActive}`,
      redirect: false,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            Promise.all([refetchByMatcher(endpoint), refetchByMatcher(`${endpoint}/${tabActive}`)]);
            handleResetForms();
            form.reset({ ...appFormsValuesDetail }, { keepDefaultValues: true });
         }
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <Skeleton loading={isLoading} name="perkuliahan_data_tugas_akhir_aturan_detail">
         {isNotEmpty(content) && (
            <CardDetail
               title="Aturan Tugas Akhir"
               endpoint={endpoint}
               cardAction={
                  <CardActions
                     tabActive={tabActive as TabsActive}
                     openForms={openForms}
                     setOpenForms={setOpenForms}
                     setDetailID={setDetailID}
                     isPending={isPending}
                     handleSubmit={handleSubmit}
                  />
               }
               fullRedirect={!openForms}
            >
               <Tabs
                  defaultValue={TAB_DETAIL_MENU_ITEMS[0].value}
                  orientation="vertical"
                  onValueChange={(key) => setTabActive(key as TabsActive)}
               >
                  <TabsList>
                     {TAB_DETAIL_MENU_ITEMS.map((item) => (
                        <TabsTrigger value={item.value} key={item.value}>
                           <item.icon /> {item.label}
                        </TabsTrigger>
                     ))}
                  </TabsList>
                  <TabsContent className="p-2" value="detail-konfigurasi">
                     <BoneSuspense name="perkuliahan_data_tugas_akhir_aturan_detail_detail_konfigurasi">
                        <DetailKonfigurasi content={content} />
                     </BoneSuspense>
                  </TabsContent>
                  <TabsContent className="p-2" value="detail-tahap">
                     <BoneSuspense name="perkuliahan_data_tugas_akhir_aturan_detail_detail_konfigurasi">
                        <DetailKonfigurasi content={content} />
                     </BoneSuspense>
                     {openForms ? (
                        detailID ? (
                           <BoneSuspense name="perkuliahan_data_tugas_akhir_aturan_detail_form_detail_tahap" className="mt-4">
                              <FormsEditDetailTahap form={form} detailID={detailID} />
                           </BoneSuspense>
                        ) : (
                           <BoneSuspense name="perkuliahan_data_tugas_akhir_aturan_detail_form_detail_tahap" className="mt-4">
                              <FormsAddDetailTahap form={form} />
                           </BoneSuspense>
                        )
                     ) : (
                        <BoneSuspense className="mt-4" name="data_table">
                           <DetailTahap id_aturan_tugas_akhir={String(id)} setOpenForms={setOpenForms} setDetailID={setDetailID} />
                        </BoneSuspense>
                     )}
                  </TabsContent>
                  <TabsContent className="p-2" value="syarat-tugas-akhir">
                     <BoneSuspense name="perkuliahan_data_tugas_akhir_aturan_detail_detail_konfigurasi">
                        <DetailKonfigurasi content={content} />
                     </BoneSuspense>
                     <BoneSuspense name="perkuliahan_data_tugas_akhir_aturan_detail_syarat_tugas_akhir">
                        <SyaratTugasAkhir
                           form={form}
                           id_aturan_tugas_akhir={String(id)}
                           openForms={openForms}
                           setOpenForms={setOpenForms}
                           detailID={detailID}
                           setDetailID={setDetailID}
                        />
                     </BoneSuspense>
                  </TabsContent>
                  <TabsContent className="p-2" value="komposisi-nilai-tugas-akhir">
                     <BoneSuspense name="perkuliahan_data_tugas_akhir_aturan_detail_detail_konfigurasi">
                        <DetailKonfigurasi content={content} />
                     </BoneSuspense>
                     {openForms ? (
                        <BoneSuspense name="perkuliahan_data_tugas_akhir_aturan_detail_forms_komposisi_nilai">
                           <FormKomposisiNilai form={form} id_aturan_tugas_akhir={String(id)} />
                        </BoneSuspense>
                     ) : (
                        <BoneSuspense name="perkuliahan_data_tugas_akhir_aturan_detail_komposisi_nilai">
                           <KomposisiNilai id_aturan_tugas_akhir={String(id)} />
                        </BoneSuspense>
                     )}
                  </TabsContent>
               </Tabs>
            </CardDetail>
         )}
      </Skeleton>
   );
}
