import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { detailTabMenus, endpoint, initDefaultValue, type FormsValues } from "../../utils";
import { lazy, memo, useCallback, useMemo, useState } from "react";
import type { ManajemenCapaian } from "@/lib/types/manajemen_capaian";
import { Separator } from "@/components/ui/separator";
import { useAppForm } from "@/hooks/form";
import { Button } from "@/components/ui/button";
import { Edit, Plus, Save, X } from "lucide-react";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Spinner } from "@/components/ui/spinner";
import { isNotEmpty, refetchByMatcher } from "@/lib/utils";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const Overview = lazy(() => import("./overview"));
const ManajemenPL = lazy(() => import("./component/manajemen-pl"));
const ManajemenPLForms = lazy(() =>
   import("./component/manajemen-pl/forms").then((module) => ({
      default: module.ManajemenPLForms,
   })),
);
const ManajemenCPL = lazy(() => import("./component/manajemen-cpl"));
const ManajemenCPLForms = lazy(() =>
   import("./component/manajemen-cpl/forms").then((module) => ({
      default: module.ManajemenCPLForms,
   })),
);
const PemetaanPLCPL = lazy(() => import("./component/pemetaan-pl-cpl"));
const PemetaanPLCPLForms = lazy(() =>
   import("./component/pemetaan-pl-cpl/forms").then((module) => ({
      default: module.PemetaanPLCPLForms,
   })),
);
const PemetaanCPLMK = lazy(() => import("./component/pemetaan-cpl-mk"));
const PemetaanCPLMKForms = lazy(() =>
   import("./component/pemetaan-cpl-mk/forms").then((module) => ({
      default: module.PemetaanCPLMKForms,
   })),
);

const CardAction = memo(function CardAction({
   currentTab,
   openForms,
   isPending,
   handleSubmit,
   setOpenForms,
   setDetailID,
}: {
   currentTab: string;
   openForms: boolean;
   isPending: boolean;
   handleSubmit: () => void;
   setOpenForms: (value: boolean) => void;
   setDetailID: (value: string) => void;
}) {
   switch (currentTab) {
      case "manajemen-cpl":
      case "manajemen-pl":
         return openForms ? (
            <>
               <Button
                  variant="destructive"
                  className="border border-input bg-destructive/10 text-destructive hover:bg-destructive/20"
                  onClick={() => {
                     setOpenForms(false);
                     setDetailID("");
                  }}
                  disabled={isPending}
               >
                  <X /> Batal
               </Button>
               <Button onClick={handleSubmit} disabled={isPending}>
                  {isPending ? <Spinner /> : <Save />} Simpan
               </Button>
            </>
         ) : (
            <Button onClick={() => setOpenForms(true)}>
               <Plus /> Tambah
            </Button>
         );
      case "pemetaan-pl-cpl":
      case "pemetaan-cpl-mk":
         return openForms ? (
            <>
               <Button
                  variant="destructive"
                  className="border border-input bg-destructive/10 text-destructive hover:bg-destructive/20"
                  onClick={() => {
                     setOpenForms(false);
                     setDetailID("");
                  }}
                  disabled={isPending}
               >
                  <X /> Batal
               </Button>
               <Button onClick={handleSubmit} disabled={isPending}>
                  {isPending ? <Spinner /> : <Save />} Simpan
               </Button>
            </>
         ) : (
            <Button onClick={() => setOpenForms(true)} className="bg-yellow-600 hover:bg-yellow-700">
               <Edit /> Ubah Data
            </Button>
         );
      default:
         return null;
   }
});

export default function Index() {
   const { id } = useParams();

   const [currentTab, setCurrentTab] = useState("manajemen-pl");
   const [detailID, setDetailID] = useState<string>("");
   const [openForms, setOpenForms] = useState<boolean>(false);

   const { content, isLoading } = useGetQueryDetail<ManajemenCapaian>({
      id,
      endpoint,
   });

   const form = useAppForm({
      defaultValues: initDefaultValue(currentTab) as FormsValues,
      onSubmit: ({ value }) => {
         onSubmit({ ...value, id_tahun_kurikulum: content.id_tahun_kurikulum, id_manajemen_capaian: content.id });
      },
   });

   const detailEndpoint = useMemo(() => detailTabMenus.find((e) => e.value === currentTab)?.endpoint ?? "", [currentTab]);

   const { onSubmit, isPending } = useSubmitData({
      id: detailID,
      form,
      endpoint: detailEndpoint,
      redirect: false,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            refetchByMatcher(detailEndpoint);
            form.reset(initDefaultValue(currentTab) as FormsValues);
            setDetailID("");
            setOpenForms(false);
         }
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const cardAction = (
      <CardAction
         currentTab={currentTab}
         openForms={openForms}
         isPending={isPending}
         handleSubmit={handleSubmit}
         setOpenForms={setOpenForms}
         setDetailID={setDetailID}
      />
   );

   return (
      <Skeleton loading={isLoading} name="perkuliahan_kurikulum_manajemen_capaian_detail">
         {isNotEmpty(content) && (
            <CardDetail title="Manajemen Capaian" endpoint={endpoint} cardAction={cardAction} fullRedirect={!openForms}>
               <Tabs
                  defaultValue={currentTab}
                  orientation="vertical"
                  onValueChange={(key) => {
                     setCurrentTab(key);
                     setDetailID("");
                     setOpenForms(false);
                  }}
               >
                  <TabsList>
                     {detailTabMenus.map((item) => (
                        <TabsTrigger key={item.value} value={item.value}>
                           <item.icon /> {item.label}
                        </TabsTrigger>
                     ))}
                  </TabsList>
                  <TabsContent className="p-2" value="manajemen-pl">
                     <BoneSuspense name="perkuliahan_kurikulum_manajemen_capaian_detail_overview">
                        <Overview content={content} />
                        <Separator className="mt-4" />
                     </BoneSuspense>
                     {detailID || openForms ? (
                        <BoneSuspense name="perkuliahan_kurikulum_manajemen_capaian_detail_manajemen_pl_forms" className="mt-4">
                           <ManajemenPLForms
                              form={form}
                              endpoint={detailTabMenus.find((e) => e.value === "manajemen-pl")?.endpoint ?? ""}
                              detailID={detailID}
                           />
                        </BoneSuspense>
                     ) : (
                        <BoneSuspense name="data_table" className="mt-4">
                           <ManajemenPL
                              endpoint={detailTabMenus.find((e) => e.value === "manajemen-pl")?.endpoint ?? ""}
                              content={content}
                              setDetailID={setDetailID}
                              setOpenForms={setOpenForms}
                           />
                        </BoneSuspense>
                     )}
                  </TabsContent>
                  <TabsContent className="p-2" value="manajemen-cpl">
                     <BoneSuspense name="perkuliahan_kurikulum_manajemen_capaian_detail_overview">
                        <Overview content={content} />
                        <Separator className="mt-4" />
                     </BoneSuspense>
                     {openForms ? (
                        <BoneSuspense className="mt-4" name="perkuliahan_kurikulum_manajemen_capaian_detail_manajemen_cpl_forms">
                           <ManajemenCPLForms
                              form={form}
                              endpoint={detailTabMenus.find((e) => e.value === "manajemen-cpl")?.endpoint ?? ""}
                              detailID={detailID}
                           />
                        </BoneSuspense>
                     ) : (
                        <BoneSuspense className="mt-4" name="data_table">
                           <ManajemenCPL
                              content={content}
                              endpoint={detailTabMenus.find((e) => e.value === "manajemen-cpl")?.endpoint ?? ""}
                              setDetailID={setDetailID}
                              setOpenForms={setOpenForms}
                           />
                        </BoneSuspense>
                     )}
                  </TabsContent>
                  <TabsContent className="p-2" value="pemetaan-pl-cpl">
                     <BoneSuspense name="perkuliahan_kurikulum_manajemen_capaian_detail_overview">
                        <Overview content={content} />
                        <Separator className="mt-4" />
                     </BoneSuspense>
                     {openForms ? (
                        <BoneSuspense className="mt-4" name="data_table">
                           <PemetaanPLCPLForms
                              form={form}
                              content={content}
                              endpoint={detailTabMenus.find((e) => e.value === "pemetaan-pl-cpl")?.endpoint ?? ""}
                           />
                        </BoneSuspense>
                     ) : (
                        <BoneSuspense className="mt-4" name="data_table">
                           <PemetaanPLCPL
                              content={content}
                              endpoint={detailTabMenus.find((e) => e.value === "pemetaan-pl-cpl")?.endpoint ?? ""}
                           />
                        </BoneSuspense>
                     )}
                  </TabsContent>
                  <TabsContent className="p-2" value="pemetaan-cpl-mk">
                     <BoneSuspense name="perkuliahan_kurikulum_manajemen_capaian_detail_overview">
                        <Overview content={content} />
                        <Separator className="mt-4" />
                     </BoneSuspense>
                     {openForms ? (
                        <BoneSuspense className="mt-4" name="data_table">
                           <PemetaanCPLMKForms
                              form={form}
                              content={content}
                              endpoint={detailTabMenus.find((e) => e.value === "pemetaan-cpl-mk")?.endpoint ?? ""}
                           />
                        </BoneSuspense>
                     ) : (
                        <BoneSuspense className="mt-4" name="data_table">
                           <PemetaanCPLMK
                              content={content}
                              endpoint={detailTabMenus.find((e) => e.value === "pemetaan-cpl-mk")?.endpoint ?? ""}
                           />
                        </BoneSuspense>
                     )}
                  </TabsContent>
               </Tabs>
            </CardDetail>
         )}
      </Skeleton>
   );
}
