import CardForms from "@/components/card-forms";
import { Separator } from "@/components/ui/separator";
import { useAppForm } from "@/hooks/form";
import { ruangKuliahFormDefaults, transformRuangKuliah } from "@/lib/types/ruang_kuliah";
import { lazy } from "react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { Fakultas } from "@/lib/types/fakultas";
import type { ProgramStudi } from "@/lib/types/program_studi";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useParams } from "react-router-dom";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const endpoint = "/data-pelengkap/perguruan-tinggi/ruang-kuliah";

const DefaultForms = lazy(() =>
   import("../default-forms").then((module) => ({
      default: module.DefaultForms,
   })),
);

const LokasiForms = lazy(() =>
   import("../lokasi-forms").then((module) => ({
      default: module.LokasiForms,
   })),
);

export default function Index() {
   const { id } = useParams();

   const { isLoading } = useGetQueryDetail({
      endpoint,
      id,
   });

   const form = useAppForm({
      defaultValues: ruangKuliahFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformRuangKuliah({ ...value });
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<{
      fakultas: Fakultas[];
      program_studi: ProgramStudi[];
   }>({
      endpoint,
      id: "options",
   });

   const optionsFakultas = useSelectOptions(contentOptions.fakultas, "id", "nama");
   const optionsProdi = useSelectOptions(
      contentOptions?.program_studi?.map((item) => ({
         value: item.id,
         label: joinNullable(item.tingkat_pend.jenjang, item.nama),
         id_fakultas: item.id_fakultas,
      })),
      "value",
      "label",
      { id_fakultas: "id_fakultas" },
   );

   return (
      <Skeleton loading={isLoadingOptions || isLoading} name="data_pelengkap_perguruan_tinggi_ruang_kuliah_forms">
         <CardForms title="Ruang Kuliah" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
            <BoneSuspense name="data_pelengkap_perguruan_tinggi_ruang_kuliah_forms_default_forms">
               <DefaultForms form={form} />
            </BoneSuspense>
            <Separator className="mt-4" />
            <BoneSuspense className="mt-4" name="data_pelengkap_perguruan_tinggi_ruang_kuliah_forms_lokasi_forms">
               <LokasiForms form={form} optionsFakultas={optionsFakultas} optionsProdi={optionsProdi} />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
