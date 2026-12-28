import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CardDetail from "@/components/card-detail";
import { useParams } from "react-router-dom";
import { detailDefaultValues, detailSidebarTabsMenus, endpoint, type DetailFormValues } from "../../utils";
import { lazy, useCallback, useState } from "react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { KelasKuliah } from "@/lib/types/kelas_kuliah";
import { Separator } from "@/components/ui/separator";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { transformKontrakKuliah } from "@/lib/types/kontrak_kuliah";
import { isNotEmpty, refetchByMatcher } from "@/lib/utils";
import { transformKelasKuliahJadwal } from "@/lib/types/kelas_kuliah_jadwal";
import { transformKrsDetail } from "@/lib/types/krs_detail";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const Overview = lazy(() => import("./component/overview"));
const DetailKelas = lazy(() => import("./component/detail-kelas"));
const DosenPengajar = lazy(() => import("./component/dosen-pengajar"));
const KontrakKuliah = lazy(() => import("./component/kontrak-kuliah"));
const KontrakKuliahForms = lazy(() =>
   import("./component/kontrak-kuliah/forms").then((module) => ({
      default: module.KontrakKuliahForms,
   })),
);
const JadwalPerkuliahan = lazy(() => import("./component/jadwal-perkuliahan"));
const JadwalPerkuliahanForms = lazy(() =>
   import("./component/jadwal-perkuliahan/forms").then((module) => ({ default: module.JadwalPerkuliahanForms })),
);
const PresensiKelas = lazy(() => import("./component/presensi-kelas"));
const KesanPerkuliahan = lazy(() => import("./component/kesan-perkuliahan"));
const NilaiPerkuliahan = lazy(() => import("./component/nilai-perkuliahan"));
const NilaiPerkuliahanForms = lazy(() =>
   import("./component/nilai-perkuliahan/forms").then((module) => ({
      default: module.NilaiPerkuliahanForms,
   })),
);
const PesertaKelas = lazy(() => import("./component/peserta-kelas"));
const CardAction = lazy(() =>
   import("./component/card-actions").then((module) => ({
      default: module.CardAction,
   })),
);

export default function Index() {
   const { id } = useParams();

   const [currentTab, setCurrentTab] = useState<string>("jadwal-perkuliahan");
   const [openForms, setOpenForms] = useState<boolean>(false);
   const [IDEdit, setIDEdit] = useState<string>("");

   const form = useAppForm({
      defaultValues: detailDefaultValues(currentTab) as DetailFormValues,
      onSubmit: ({ value }) => {
         const payload = (() => {
            switch (currentTab) {
               case "kontrak-kuliah":
                  return transformKontrakKuliah({ ...value, id_kelas_kuliah: String(id) });

               case "jadwal-perkuliahan":
                  return {
                     ...transformKelasKuliahJadwal(value),
                     dosen_pengajar: value.dosen_pengajar,
                     id_ruang_kuliah: value.id_ruang_kuliah,
                  };

               case "nilai-perkuliahan":
                  return transformKrsDetail(value);

               default:
                  return value;
            }
         })();

         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: IDEdit!,
      form,
      endpoint: detailSidebarTabsMenus.find((e) => e.value === currentTab)?.endpoint ?? "",
      redirect: false,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            refetchByMatcher(currentTab);
            setOpenForms(false);
            setIDEdit("");
         }
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const { content: contentOverview, isLoading } = useGetQueryDetail<
      KelasKuliah & {
         _count: {
            krs_detail: number;
         };
      }
   >({
      endpoint: `${endpoint}/overview`,
      id,
   });

   const cardAction = (
      <CardAction
         currentTab={currentTab}
         openForms={openForms}
         IDEdit={IDEdit}
         isPending={isPending}
         handleSubmit={handleSubmit}
         setOpenForms={setOpenForms}
      />
   );

   return (
      <Skeleton loading={isLoading} name="perkuliahan_kelas_kelas_kuliah_detail">
         {isNotEmpty(contentOverview) && (
            <CardDetail title="Kelas Kuliah" endpoint={endpoint} cardAction={cardAction} fullRedirect={openForms ? false : true}>
               <Tabs value={currentTab} orientation="vertical" onValueChange={setCurrentTab}>
                  <TabsList>
                     {detailSidebarTabsMenus.map((item) => (
                        <TabsTrigger value={item.value} key={item.value}>
                           <item.icon /> {item.label}
                        </TabsTrigger>
                     ))}
                  </TabsList>
                  <TabsContent className="p-2" value="detail-kelas">
                     <BoneSuspense name="perkuliahan_kelas_kelas_kuliah_detail_detail_kelas">
                        <DetailKelas id={id!} endpoint={detailSidebarTabsMenus.find((e) => e.value === "detail-kelas")?.endpoint ?? ""} />
                     </BoneSuspense>
                  </TabsContent>
                  <TabsContent className="p-2" value="dosen-pengajar">
                     <BoneSuspense name="perkuliahan_kelas_kelas_kuliah_detail_overview">
                        <Overview content={contentOverview} />
                     </BoneSuspense>
                     <BoneSuspense className="mt-4" name="data_table">
                        <DosenPengajar
                           id={id!}
                           endpoint={detailSidebarTabsMenus.find((e) => e.value === "dosen-pengajar")?.endpoint ?? ""}
                        />
                     </BoneSuspense>
                  </TabsContent>
                  <TabsContent className="p-2" value="kontrak-kuliah">
                     <BoneSuspense name="perkuliahan_kelas_kelas_kuliah_detail_overview">
                        <Overview content={contentOverview} />
                     </BoneSuspense>
                     <Separator className="mt-4" />
                     {openForms ? (
                        <BoneSuspense className="mt-4" boneClass="perkuliahan_kelas_kelas_kuliah_detail_kontrak_kuliah_forms">
                           <KontrakKuliahForms
                              form={form}
                              id={id!}
                              endpoint={detailSidebarTabsMenus.find((e) => e.value === "kontrak-kuliah")?.endpoint ?? ""}
                           />
                        </BoneSuspense>
                     ) : (
                        <BoneSuspense className="mt-4" name="perkuliahan_kelas_kelas_kuliah_detail_kontrak_kuliah">
                           <KontrakKuliah
                              id={id!}
                              endpoint={detailSidebarTabsMenus.find((e) => e.value === "kontrak-kuliah")?.endpoint ?? ""}
                           />
                        </BoneSuspense>
                     )}
                  </TabsContent>
                  <TabsContent className="p-2" value="jadwal-perkuliahan">
                     <BoneSuspense name="perkuliahan_kelas_kelas_kuliah_detail_overview">
                        <Overview content={contentOverview} />
                     </BoneSuspense>
                     {openForms && IDEdit ? (
                        <BoneSuspense className="mt-4" name="perkuliahan_kelas_kelas_kuliah_detail_jadwal_perkuliahan_forms">
                           <JadwalPerkuliahanForms
                              form={form}
                              IDEdit={IDEdit}
                              endpoint={detailSidebarTabsMenus.find((e) => e.value === "jadwal-perkuliahan")?.endpoint ?? ""}
                           />
                        </BoneSuspense>
                     ) : (
                        <BoneSuspense className="mt-4" name="data_table">
                           <JadwalPerkuliahan
                              id={id!}
                              endpoint={detailSidebarTabsMenus.find((e) => e.value === "jadwal-perkuliahan")?.endpoint ?? ""}
                              setIDEdit={setIDEdit}
                              setOpenForms={setOpenForms}
                           />
                        </BoneSuspense>
                     )}
                  </TabsContent>
                  <TabsContent className="p-2" value="presensi-kelas">
                     <BoneSuspense name="perkuliahan_kelas_kelas_kuliah_detail_overview">
                        <Overview content={contentOverview} />
                     </BoneSuspense>
                     <BoneSuspense className="mt-4" name="data_table">
                        <PresensiKelas
                           id={id!}
                           endpoint={detailSidebarTabsMenus.find((e) => e.value === "presensi-kelas")?.endpoint ?? ""}
                        />
                     </BoneSuspense>
                  </TabsContent>
                  <TabsContent className="p-2" value="kesan-perkuliahan">
                     <BoneSuspense name="perkuliahan_kelas_kelas_kuliah_detail_overview">
                        <Overview content={contentOverview} />
                     </BoneSuspense>
                     <BoneSuspense className="mt-4" name="data_table">
                        <KesanPerkuliahan
                           id={id!}
                           endpoint={detailSidebarTabsMenus.find((e) => e.value === "kesan-perkuliahan")?.endpoint ?? ""}
                        />
                     </BoneSuspense>
                  </TabsContent>
                  <TabsContent className="p-2" value="nilai-perkuliahan">
                     <BoneSuspense name="perkuliahan_kelas_kelas_kuliah_detail_overview">
                        <Overview content={contentOverview} />
                     </BoneSuspense>
                     {openForms ? (
                        <BoneSuspense className="mt-4" name="data_table">
                           <NilaiPerkuliahanForms
                              form={form}
                              endpoint={detailSidebarTabsMenus.find((e) => e.value === "nilai-perkuliahan")?.endpoint ?? ""}
                              id={id!}
                              contentOverview={contentOverview}
                           />
                        </BoneSuspense>
                     ) : (
                        <BoneSuspense className="mt-4" name="data_table">
                           <NilaiPerkuliahan
                              endpoint={detailSidebarTabsMenus.find((e) => e.value === "nilai-perkuliahan")?.endpoint ?? ""}
                              id={id!}
                              contentOverview={contentOverview}
                           />
                        </BoneSuspense>
                     )}
                  </TabsContent>
                  <TabsContent className="p-2" value="peserta-kelas">
                     <BoneSuspense name="perkuliahan_kelas_kelas_kuliah_detail_overview">
                        <Overview content={contentOverview} />
                     </BoneSuspense>
                     <BoneSuspense className="mt-4" name="data_table">
                        <PesertaKelas
                           id_kelas_kuliah={id!}
                           endpoint={detailSidebarTabsMenus.find((e) => e.value === "peserta-kelas")?.endpoint ?? ""}
                        />
                     </BoneSuspense>
                  </TabsContent>
               </Tabs>
            </CardDetail>
         )}
      </Skeleton>
   );
}
