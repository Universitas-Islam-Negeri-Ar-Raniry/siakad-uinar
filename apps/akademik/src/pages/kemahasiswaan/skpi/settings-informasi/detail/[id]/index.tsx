import CardDetail from "@/components/card-detail";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useParams } from "react-router-dom";
import { endpoint, tabsMenus, type TabsMenuValue } from "../../utils";
import { lazy, useState, type ReactNode } from "react";
import type { ProgramStudi } from "@/lib/types/program_studi";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { switchCase } from "@/lib/utils";
import CardActions from "./component/card-actions";

const Info = lazy(() => import("./component/info"));
const SettingsKKNI = lazy(() => import("./component/settings-kkni"));
const KemampuanKerja = lazy(() => import("./component/kemampuan-kerja"));
const PenguasaanPengetahuan = lazy(() => import("./component/penguasaan-pengetahuan"));
const SikapKhusus = lazy(() => import("./component/sikap-khusus"));

export default function Index() {
   const { id } = useParams();

   const [currentTab, setCurrentTab] = useState<TabsMenuValue>("settings-kkni");

   const { content, isLoading } = useGetQueryDetail<ProgramStudi>({
      id,
      endpoint,
   });

   return (
      <Skeleton loading={isLoading} name="kemahasiswaan_skpi_settings_informasi_detail">
         <CardDetail title="Settings Informasi" endpoint={endpoint} cardAction={<CardActions />}>
            <BoneSuspense name="kemahasiswaan_skpi_settings_informasi_detail_info">
               <Info content={content} />
            </BoneSuspense>
            <Tabs defaultValue={currentTab} className="mt-4" onValueChange={(key) => setCurrentTab(key as TabsMenuValue)}>
               <TabsList>
                  {tabsMenus.map((item) => {
                     return (
                        <TabsTrigger key={item.value} value={item.value}>
                           {item.label}
                        </TabsTrigger>
                     );
                  })}
               </TabsList>
               <TabsContent value={currentTab} className="m-2">
                  {switchCase<TabsMenuValue, ReactNode>(
                     currentTab,
                     {
                        "settings-kkni": (
                           <BoneSuspense name="kemahasiswaan_skpi_settings_informasi_detail_settings_kkni">
                              <SettingsKKNI content={content} />
                           </BoneSuspense>
                        ),
                        "kemampuan-kerja": (
                           <BoneSuspense name="kemahasiswaan_skpi_settings_informasi_detail_kemampuan_kerja">
                              <KemampuanKerja content={content} />
                           </BoneSuspense>
                        ),
                        "penguasaan-pengetahuan": (
                           <BoneSuspense name="kemahasiswaan_skpi_settings_informasi_detail_penguasaan_pengetahuan">
                              <PenguasaanPengetahuan content={content} />
                           </BoneSuspense>
                        ),
                        "sikap-khusus": (
                           <BoneSuspense name="kemahasiswaan_skpi_settings_informasi_detail_sikap_khusus">
                              <SikapKhusus content={content} />
                           </BoneSuspense>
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
