import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { lazy, useCallback, useEffect, useState, type ReactNode } from "react";
import { defaultValues, endpoint, tabsMenus, transformPayload, type ContentOptions, type TabsMenuValue } from "../../utils";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useNavigate, useParams } from "react-router-dom";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { ProgramStudi } from "@/lib/types/program_studi";
import { mapInfoSkpiToFormValues } from "@/lib/types/info_skpi";
import { mapSkpiKemampuanKerjaToFormValues } from "@/lib/types/skpi_kemampuan_kerja";
import { mapSkpiKkniToFormValues } from "@/lib/types/skpi_kkni";
import { mapSkpiPenguasaanToFormValues } from "@/lib/types/skpi_penguasaan";
import { mapSkpiSikapToFormValues } from "@/lib/types/skpi_sikap";
import { joinNullable, refetchByMatcher, switchCase } from "@/lib/utils";
import { BoneSuspense } from "boneyard-js/react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { decode } from "html-entities";

const Info = lazy(() =>
   import("./component/info").then((module) => ({
      default: module.Info,
   })),
);
const SettingsKKNI = lazy(() =>
   import("./component/settings-kkni").then((module) => ({
      default: module.SettingsKKNI,
   })),
);
const KemampuanKerja = lazy(() =>
   import("./component/kemampuan-kerja").then((module) => ({
      default: module.KemampuanKerja,
   })),
);
const PenguasaanPengetahuan = lazy(() =>
   import("./component/penguasaan-pengetahuan").then((module) => ({
      default: module.PenguasaanPengetahuan,
   })),
);
const SikapKhusus = lazy(() =>
   import("./component/sikap-khusus").then((module) => ({
      default: module.SikapKhusus,
   })),
);

export default function Index() {
   const { id } = useParams();

   const navigate = useNavigate();

   const [currentTab, setCurrentTab] = useState<TabsMenuValue>("settings-kkni");

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         const payload = transformPayload(value);
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      redirect: false,
      refetchQuery: [[endpoint]],
      onSuccessCallback: (res) => {
         if (res.success) {
            refetchByMatcher(`${endpoint}/detail/${id}`);
            navigate(`${endpoint}/detail/${id}`);
         }
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<ProgramStudi>({
      endpoint,
      id,
   });

   useEffect(() => {
      if (isLoadingOptions || isLoadingDetail || !contentDetail) return;
      form.reset(
         {
            ...defaultValues,
            info_skpi: {
               ...mapInfoSkpiToFormValues(contentDetail.info_skpi),
               id_program_studi: joinNullable(contentDetail?.tingkat_pend?.jenjang, contentDetail?.nama),
            },
            skpi_kemampuan_kerja: {
               ...mapSkpiKemampuanKerjaToFormValues(contentDetail.skpi_kemampuan_kerja),
               kemampuan: decode(contentDetail?.skpi_kemampuan_kerja?.kemampuan),
               kemampuan_en: decode(contentDetail?.skpi_kemampuan_kerja?.kemampuan_en),
            },
            skpi_kkni: {
               ...mapSkpiKkniToFormValues(contentDetail.skpi_kkni),
               pendahuluan: decode(contentDetail?.skpi_kkni?.pendahuluan),
               pendahuluan_en: decode(contentDetail?.skpi_kkni?.pendahuluan_en),
               info_kkni: decode(contentDetail?.skpi_kkni?.info_kkni),
               info_kkni_en: decode(contentDetail?.skpi_kkni?.info_kkni_en),
            },
            skpi_penguasaan: {
               ...mapSkpiPenguasaanToFormValues(contentDetail.skpi_penguasaan),
               penguasaan: decode(contentDetail?.skpi_penguasaan?.penguasaan),
               penguasaan_en: decode(contentDetail?.skpi_penguasaan?.penguasaan_en),
            },
            skpi_sikap: {
               ...mapSkpiSikapToFormValues(contentDetail.skpi_sikap),
               sikap: decode(contentDetail?.skpi_sikap?.sikap),
               sikap_en: decode(contentDetail?.skpi_sikap?.sikap_en),
            },
         },
         { keepDefaultValues: true },
      );

      return () => {};
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <CardForms title="Settings Informasi" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
         <BoneSuspense name="kemahasiswaan_skpi_settings_informasi_forms_info">
            <Info form={form} contentOptions={contentOptions} />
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
                        <BoneSuspense name="kemahasiswaan_skpi_settings_informasi_forms_settings_kkni">
                           <SettingsKKNI form={form} />
                        </BoneSuspense>
                     ),
                     "kemampuan-kerja": (
                        <BoneSuspense name="kemahasiswaan_skpi_settings_informasi_forms_kemampuan_kerja">
                           <KemampuanKerja form={form} />
                        </BoneSuspense>
                     ),
                     "penguasaan-pengetahuan": (
                        <BoneSuspense name="kemahasiswaan_skpi_settings_informasi_forms_penguasaan_pengetahuan">
                           <PenguasaanPengetahuan form={form} />
                        </BoneSuspense>
                     ),
                     "sikap-khusus": (
                        <BoneSuspense name="kemahasiswaan_skpi_settings_informasi_forms_sikap_khusus">
                           <SikapKhusus form={form} />
                        </BoneSuspense>
                     ),
                  },
                  null,
               )}
            </TabsContent>
         </Tabs>
      </CardForms>
   );
}
