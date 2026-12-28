import CardDetail from "@/components/card-detail";
import { detailTabsMenu, endpoint, formDefaultValues } from "./utils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lazy, useCallback, useState } from "react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import type { KurikulumProdi } from "@/lib/types/kurikulum_prodi";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { isNotEmpty, refetchByMatcher } from "@/lib/utils";
import { transformPredikatKelulusan } from "@/lib/types/predikat_kelulusan";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const CardAction = lazy(() => import("./component/card-action"));
const Overview = lazy(() => import("./component/overview"));
const DaftarMatakuliah = lazy(() =>
   import("./component/mata-kuliah/index").then((module) => ({
      default: module.DaftarMatakuliah,
   })),
);
const SkalaNilai = lazy(() => import("./component/skala-nilai"));
const PredikatKelulusan = lazy(() => import("./component/predikat-kelulusan"));
const FormsPredikatKelulusan = lazy(() =>
   import("./component/predikat-kelulusan/forms").then((module) => ({
      default: module.FormsPredikatKelulusan,
   })),
);

export default function Index() {
   const [tabActive, setTabActive] = useState<string>("matakuliah-kurikulum");
   const [openDetail, setOpenDetail] = useState<boolean>(false);
   const [isEditData, setIsEditData] = useState<boolean>(false);
   const [IDMatakuliahKurikulum, setIDMatakuliahKurikulum] = useState<string>("");

   const { id } = useParams();

   const { content, isLoading } = useGetQueryDetail<KurikulumProdi>({
      endpoint,
      id,
   });

   const form = useAppForm({
      defaultValues: formDefaultValues(tabActive),
      onSubmit: ({ value }) => {
         if (tabActive === "matakuliah-kurikulum") {
            const matakuliahKurikulum = value as {
               matakuliah?: { value: string; label: string };
            };
            const formValues = {
               ...value,
               id_program_studi: content?.id_program_studi,
               id_matakuliah: matakuliahKurikulum.matakuliah?.value,
               id_kurikulum_prodi: content?.id,
            };

            onSubmit(formValues);
         } else if (tabActive === "predikat-kelulusan") {
            const formValues = {
               ...value,
               predikat_kelulusan: value?.predikat_kelulusan?.map((item) => transformPredikatKelulusan({ ...item })) ?? [],
            };

            onSubmit({ ...formValues });
         }
      },
   });

   const { isPending, onSubmit } = useSubmitData({
      id: IDMatakuliahKurikulum,
      endpoint: `${endpoint}/${tabActive}`,
      form,
      redirect: false,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            setIsEditData(false);
            refetchByMatcher(`${endpoint}/${id}`);
         }
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   return (
      <Skeleton loading={isLoading} name="perkuliahan_kurikulum_kurikulum_prodi_detail">
         {isNotEmpty(content) && (
            <CardDetail
               title="Kurikulum Program Studi"
               endpoint={endpoint}
               fullRedirect={!openDetail && !isEditData}
               cardAction={
                  <CardAction
                     tabActive={tabActive}
                     openDetail={openDetail}
                     setOpenDetail={setOpenDetail}
                     isEditData={isEditData}
                     setIsEditData={setIsEditData}
                     handleSubmit={handleSubmit}
                     isPending={isPending}
                  />
               }
            >
               <Tabs defaultValue={detailTabsMenu?.[0]?.value} orientation="vertical" onValueChange={(key) => setTabActive(key)}>
                  <TabsList>
                     {detailTabsMenu.map((item) => (
                        <TabsTrigger value={item.value} key={item.value}>
                           <item.icon /> {item.label}
                        </TabsTrigger>
                     ))}
                  </TabsList>
                  {detailTabsMenu.map((item) => (
                     <TabsContent value={item.value} key={item.value} className="p-2">
                        <BoneSuspense name="perkuliahan_kurikulum_kurikulum_prodi_detail_overview">
                           <Overview content={content} />
                        </BoneSuspense>

                        {(() => {
                           switch (item.value) {
                              case "matakuliah-kurikulum":
                                 return (
                                    <BoneSuspense className="mt-4" name="perkuliahan_kurikulum_kurikulum_prodi_detail_mata_kuliah">
                                       <DaftarMatakuliah
                                          content={content}
                                          openDetail={openDetail}
                                          setOpenDetail={setOpenDetail}
                                          isEditData={isEditData}
                                          form={form}
                                          IDMatakuliahKurikulum={IDMatakuliahKurikulum}
                                          setIDMatakuliahKurikulum={setIDMatakuliahKurikulum}
                                       />
                                    </BoneSuspense>
                                 );
                              case "skala-nilai":
                                 return (
                                    <BoneSuspense className="mt-4" name="data_table">
                                       <SkalaNilai
                                          id_kurikulum_prodi={String(id)}
                                          id_tahun_kurikulum={String(content.id_tahun_kurikulum)}
                                       />
                                    </BoneSuspense>
                                 );
                              case "predikat-kelulusan":
                                 return (
                                    <BoneSuspense className="mt-4" name="data_table">
                                       {isEditData ? (
                                          <FormsPredikatKelulusan form={form} id_kurikulum_prodi={String(id)} />
                                       ) : (
                                          <PredikatKelulusan id_kurikulum_prodi={String(id)} />
                                       )}
                                    </BoneSuspense>
                                 );
                           }
                        })()}
                     </TabsContent>
                  ))}
               </Tabs>
            </CardDetail>
         )}
      </Skeleton>
   );
}
