import CardDetail from "@/components/card-detail";
import { useParams } from "react-router-dom";
import { appFormValues, detailTabsMenus, endpoint, transformHandleSubmit, type TabActive } from "./utils";
import { lazy, useCallback, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { Matakuliah } from "@/lib/types/matakuliah";
import CardAction from "./component/card-action";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { isNotEmpty } from "@/lib/utils";

const DefaultDetail = lazy(() => import("./component/default"));
const Overview = lazy(() => import("./component/overview"));
const PemetaanCPL = lazy(() => import("./component/pemetaan-cpl"));
const PemetaanCPLEditForms = lazy(() =>
   import("./component/pemetaan-cpl/edit_forms").then((module) => ({
      default: module.EditForms,
   })),
);
const PemetaanCPMK = lazy(() => import("./component/pemetaan-cpmk"));
const PemetaanCPMKForms = lazy(() =>
   import("./component/pemetaan-cpmk/forms").then((module) => ({
      default: module.PemetaanCPMKForms,
   })),
);
const DetailRPS = lazy(() => import("./component/detail-rps"));
const FormsDetailRPS = lazy(() =>
   import("./component/detail-rps/forms").then((module) => ({
      default: module.FormsDetailRPS,
   })),
);
const RencanaPembelajaran = lazy(() => import("./component/rencana-pembelajaran"));
const AddFormsRencanaPembelajaran = lazy(() =>
   import("./component/rencana-pembelajaran/add-forms").then((module) => ({
      default: module.AddFormsRencanaPembelajaran,
   })),
);
const EditFormsRencanaPembelajaran = lazy(() =>
   import("./component/rencana-pembelajaran/edit-forms").then((module) => ({
      default: module.EditFormsRencanaPembelajaran,
   })),
);
const RencanaEvaluasi = lazy(() => import("./component/rencana-evaluasi"));
const RencanaEvaluasiForms = lazy(() =>
   import("./component/rencana-evaluasi/forms").then((module) => ({
      default: module.RencanaEvaluasiForms,
   })),
);

export default function Index() {
   const { id: id_matakuliah } = useParams();

   const [tabActive, setTabActive] = useState<TabActive>("data-matakuliah");
   const [addForms, setAddForms] = useState<boolean>(false);
   const [editForms, setEditForms] = useState<boolean>(false);
   const [IDEdit, setIDEdit] = useState<string>("");

   const { content, isLoading } = useGetQueryDetail<Matakuliah & { periode_aktif: number }>({
      id: id_matakuliah,
      endpoint,
   });

   const form = useAppForm({
      defaultValues: appFormValues(),
      onSubmit: ({ value }) => onSubmit(transformHandleSubmit(tabActive, value)),
   });

   const { isPending, onSubmit } = useSubmitData({
      id: IDEdit,
      form,
      endpoint: `${endpoint}/${tabActive}`,
      redirect: false,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            setAddForms(false);
            setEditForms(false);
            form.reset();
         }
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <Skeleton loading={isLoading} name="perkuliahan_kurikulum_matakuliah_detail">
         {isNotEmpty(content) && (
            <CardDetail
               title="Mata Kuliah"
               endpoint={endpoint}
               cardAction={
                  <CardAction
                     tabActive={tabActive}
                     editForms={editForms}
                     setEditForms={setEditForms}
                     addForms={addForms}
                     setAddForms={setAddForms}
                     isPending={isPending}
                     handleSubmit={handleSubmit}
                  />
               }
               fullRedirect={!editForms && !addForms}
            >
               <Tabs
                  value={tabActive}
                  orientation="vertical"
                  onValueChange={(key) => {
                     setTabActive(key as TabActive);
                  }}
                  className="flex w-full"
               >
                  <TabsList>
                     {detailTabsMenus.map((item) => (
                        <TabsTrigger value={item.value} key={item.value}>
                           <item.icon /> {item.label}
                        </TabsTrigger>
                     ))}
                  </TabsList>
                  <TabsContent className="p-2" value="data-matakuliah">
                     <BoneSuspense name="perkuliahan_kurikulum_matakuliah_detail_default_detail">
                        <DefaultDetail content={content} />
                     </BoneSuspense>
                  </TabsContent>
                  <TabsContent className="p-2" value="pemetaan-cpl">
                     <BoneSuspense name="perkuliahan_kurikulum_matakuliah_detail_overview">
                        <Overview content={content} />
                     </BoneSuspense>
                     {editForms ? (
                        <BoneSuspense className="mt-4" name="data_table">
                           <PemetaanCPLEditForms form={form} content={content} />
                        </BoneSuspense>
                     ) : (
                        <BoneSuspense className="mt-4" name="data_table">
                           <PemetaanCPL content={content} />
                        </BoneSuspense>
                     )}
                  </TabsContent>
                  <TabsContent className="p-2" value="pemetaan-cpmk">
                     <BoneSuspense name="perkuliahan_kurikulum_matakuliah_detail_overview">
                        <Overview content={content} />
                     </BoneSuspense>
                     {editForms ? (
                        <BoneSuspense className="mt-4" name="data_table">
                           <PemetaanCPMKForms form={form} content={content} />
                        </BoneSuspense>
                     ) : (
                        <BoneSuspense className="mt-4" name="data_table">
                           <PemetaanCPMK content={content} />
                        </BoneSuspense>
                     )}
                  </TabsContent>
                  <TabsContent className="p-2" value="detail-rps">
                     <BoneSuspense name="perkuliahan_kurikulum_matakuliah_detail_overview">
                        <Overview content={content} />
                     </BoneSuspense>
                     {editForms ? (
                        <BoneSuspense className="mt-4" name="perkuliahan_kurikulum_matakuliah_detail_form_detail_rps">
                           <FormsDetailRPS form={form} content={content} />
                        </BoneSuspense>
                     ) : (
                        <BoneSuspense className="mt-4" name="perkuliahan_kurikulum_matakuliah_detail_detail_rps">
                           <DetailRPS content={content} />
                        </BoneSuspense>
                     )}
                  </TabsContent>
                  <TabsContent className="p-2" value="rencana-pembelajaran">
                     <BoneSuspense name="perkuliahan_kurikulum_matakuliah_detail_overview">
                        <Overview content={content} />
                     </BoneSuspense>
                     {addForms ? (
                        <BoneSuspense className="mt-4" name="perkuliahan_kurikulum_matakuliah_detail_form_rencana_pembelajaran">
                           <AddFormsRencanaPembelajaran form={form} content={content} />
                        </BoneSuspense>
                     ) : editForms ? (
                        <BoneSuspense className="mt-4" name="perkuliahan_kurikulum_matakuliah_detail_form_rencana_pembelajaran">
                           <EditFormsRencanaPembelajaran form={form} content={content} IDEdit={String(IDEdit)} />
                        </BoneSuspense>
                     ) : (
                        <BoneSuspense className="mt-4" name="data_table">
                           <RencanaPembelajaran content={content} setEditForms={setEditForms} setIDEdit={setIDEdit} />
                        </BoneSuspense>
                     )}
                  </TabsContent>
                  <TabsContent className="p-2" value="rencana-evaluasi">
                     <BoneSuspense name="perkuliahan_kurikulum_matakuliah_detail_overview">
                        <Overview content={content} />
                     </BoneSuspense>
                     {editForms ? (
                        <BoneSuspense className="mt-4" name="data_table">
                           <RencanaEvaluasiForms form={form} content={content} />
                        </BoneSuspense>
                     ) : (
                        <BoneSuspense className="mt-4" name="data_table">
                           <RencanaEvaluasi content={content} />
                        </BoneSuspense>
                     )}
                  </TabsContent>
               </Tabs>
            </CardDetail>
         )}
      </Skeleton>
   );
}
