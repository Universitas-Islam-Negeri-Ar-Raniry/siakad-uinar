import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { endpoint, TABS_MENUS, type ContentOptions, type FilterValues } from "./utils";
import { lazy, useMemo, useState } from "react";
import { Separator } from "@/components/ui/separator";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { isNotEmpty } from "@/lib/utils";

const FilterData = lazy(() => import("./component/filter"));
const RingkasanKTW = lazy(() => import("./component/ringkasan-ktw"));
const PeringkatKTWProdi = lazy(() => import("./component/peringkat-ktw-program-studi"));

export default function Index() {
   const [inputValue, setInputValue] = useState<FilterValues>({ angkatan: "", id_fakultas: "", id_program_studi: "", jenjang: "" });

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   const effectiveInputValue = useMemo(() => {
      if (!contentOptions) return inputValue;

      const angkatan = Array.isArray(contentOptions.angkatan) ? contentOptions.angkatan : [];
      const tingkatPend = Array.isArray(contentOptions.tingkat_pend) ? contentOptions.tingkat_pend : [];
      const firstAngkatan = angkatan[0];
      const firstTingkatPend = tingkatPend[0];

      return {
         ...inputValue,
         angkatan: inputValue.angkatan === "" ? (firstAngkatan ? String(firstAngkatan.angkatan) : "") : inputValue.angkatan,
         jenjang: inputValue.jenjang === "" ? (firstTingkatPend ? String(firstTingkatPend.id) : "") : inputValue.jenjang,
      };
   }, [contentOptions, inputValue]);

   const mapMasaStudi = useMemo(() => {
      const tingkatPend = Array.isArray(contentOptions?.tingkat_pend) ? contentOptions.tingkat_pend : [];
      return Object.fromEntries(tingkatPend.map((item) => [item.id, item]));
   }, [contentOptions]);

   return (
      <Skeleton loading={isLoadingOptions} name="beranda">
         {isNotEmpty(contentOptions) && (
            <Card>
               <CardHeader>
                  <CardTitle>Dashboard Monitoring Kelulusan Tepat Waktu (KTW)</CardTitle>
                  <CardDescription>
                     Pantau capaian kelulusan tepat waktu mahasiswa berdasarkan kohort, program studi, fakultas, dan periode akademik.
                  </CardDescription>
               </CardHeader>
               <CardContent>
                  <BoneSuspense name="beranda_filter_data">
                     <FilterData contentOptions={contentOptions} inputValue={effectiveInputValue} setInputValue={setInputValue} />
                  </BoneSuspense>
                  <Separator className="mt-4 mb-4" />
                  <FieldSet>
                     <FieldGroup>
                        <Tabs defaultValue={TABS_MENUS[0].value} className="w-full">
                           <TabsList>
                              {TABS_MENUS.map((item) => (
                                 <TabsTrigger value={item.value} key={item.value}>
                                    <item.icon /> {item.label}
                                 </TabsTrigger>
                              ))}
                           </TabsList>
                           <TabsContent value="ringkasan-ktw" className="">
                              <BoneSuspense name="beranda_ringkasan_ktw">
                                 <RingkasanKTW masaStudi={mapMasaStudi} inputValue={effectiveInputValue} />
                              </BoneSuspense>
                           </TabsContent>
                           <TabsContent value="peringkat-ktw-program-studi">
                              <BoneSuspense name="beranda_pringkat_ktw_prodi">
                                 <PeringkatKTWProdi inputValue={effectiveInputValue} />
                              </BoneSuspense>
                           </TabsContent>
                        </Tabs>
                     </FieldGroup>
                  </FieldSet>
               </CardContent>
            </Card>
         )}
      </Skeleton>
   );
}
