import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { lazy, useCallback, useState } from "react";
import { defaultValues, endpoint, tabsMenuForms, transformPayload, type FormOptions, type FormValues } from "../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { isNotEmpty } from "@/lib/utils";

const KelasForms = lazy(() =>
   import("./component/kelas-forms").then((module) => ({
      default: module.KelasForms,
   })),
);

const JadwalForms = lazy(() =>
   import("./component/jadwal").then((module) => ({
      default: module.JadwalForms,
   })),
);

const JadwalMingguanForms = lazy(() =>
   import("./component/jadwal-mingguan").then((module) => ({
      default: module.JadwalMingguanForms,
   })),
);

const SebaranProdiForms = lazy(() =>
   import("./component/sebaran-prodi").then((module) => ({
      default: module.SebaranProdiForms,
   })),
);

export default function Index() {
   const [currentTab, setCurrentTab] = useState<string>("jadwal");

   const form = useAppForm({
      defaultValues: defaultValues as FormValues,
      onSubmit: ({ value }) => {
         const payload = transformPayload(value);
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const { isLoading: isLoadingOptions, content: contentOptions } = useGetQueryDetail<FormOptions>({
      endpoint,
      id: "options",
   });

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_kelas_kelas_kuliah_forms">
         {isNotEmpty(contentOptions) && (
            <CardForms title="Kelas Kuliah" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <BoneSuspense name="perkuliahan_kelas_kelas_kuliah_forms_default_forms">
                  <KelasForms form={form} contentOptions={contentOptions} />
               </BoneSuspense>
               <Tabs defaultValue={currentTab} className="mt-4" onValueChange={(key) => setCurrentTab(key)}>
                  <TabsList>
                     {tabsMenuForms.map((item) => (
                        <TabsTrigger value={item.value} key={item.value}>
                           <item.icon /> {item.label}
                        </TabsTrigger>
                     ))}
                  </TabsList>
                  <TabsContent value="jadwal" className="p-2">
                     <BoneSuspense name="perkuliahan_kelas_kelas_kuliah_forms_jadwal_forms">
                        <JadwalForms form={form} contentOptions={contentOptions} />
                     </BoneSuspense>
                     <Separator className="mt-4" />
                     <BoneSuspense className="mt-4" name="perkuliahan_kelas_kelas_kuliah_forms_jadwal_mingguan_forms">
                        <JadwalMingguanForms form={form} contentOptions={contentOptions} />
                     </BoneSuspense>
                  </TabsContent>
                  <TabsContent value="sebaran-prodi" className="p-2">
                     <BoneSuspense name="perkuliahan_kelas_kelas_kuliah_forms_sebaran_prodi_forms">
                        <SebaranProdiForms form={form} contentOptions={contentOptions} />
                     </BoneSuspense>
                  </TabsContent>
               </Tabs>
            </CardForms>
         )}
      </Skeleton>
   );
}
