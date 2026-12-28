import CardForms from "@/components/card-forms";
import { useAppForm } from "@/hooks/form";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import type { TahunKurikulum } from "@/lib/types/tahun_kurikulum";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { lazy, useCallback, useMemo } from "react";
import { initDefaultValue } from "../utils";
import { transformMatakuliah } from "@/lib/types/matakuliah";
import type { MappingJenisMatakuliah } from "@/lib/types/mapping_jenis_matakuliah";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { KelompokMatakuliah } from "@/lib/types/kelompok_matakuliah";
import { useNavigate } from "react-router-dom";
import { Separator } from "@/components/ui/separator";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const endpoint = "/perkuliahan/kurikulum/matakuliah";

const DefaultForms = lazy(() =>
   import("./default-forms").then((module) => ({
      default: module.DefaultForms,
   })),
);

const DosenPenanggungJawabForms = lazy(() =>
   import("./dosen-penanggung-jawab-forms").then((module) => ({
      default: module.DosenPenanggungJawabForms,
   })),
);

export default function Index() {
   const navigate = useNavigate();

   const form = useAppForm({
      defaultValues: initDefaultValue,
      onSubmit: ({ value }) => {
         const payload = transformMatakuliah({
            ...value,
         });
         onSubmit({ ...payload, koordinator_matakuliah: value.koordinator_matakuliah, pengembang_rps: value.pengembang_rps });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      refetchQuery: [[endpoint]],
      redirect: false,
      onSuccessCallback: (res) => {
         const { success, data } = res;
         if (success && data?.redirect && data?.id_matakuliah) {
            navigate(`${endpoint}/detail/${data.id_matakuliah}`);
         }
      },
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<{
      tahun_kurikulum: TahunKurikulum[];
      mapping_jenis_matakuliah: MappingJenisMatakuliah[];
      program_studi: ProgramStudi[];
      kelompok_matakuliah: KelompokMatakuliah[];
   }>({
      endpoint,
      id: "options",
   });

   const mapJenisMatakuliah = useMemo(
      () =>
         contentOptions?.mapping_jenis_matakuliah?.map((item) => ({
            value: item.id,
            label: joinNullable(item.nama, item.jenis_matakuliah.nama),
         })),
      [contentOptions.mapping_jenis_matakuliah],
   );

   const mapProdi = useMemo(
      () => contentOptions?.program_studi?.map((item) => ({ value: item.id, label: joinNullable(item.tingkat_pend.jenjang, item.nama) })),
      [contentOptions.program_studi],
   );

   const optionsTahunKurikulum = useSelectOptions(contentOptions.tahun_kurikulum, "id", "tahun");
   const optionsMappingJenisMatakuliah = useSelectOptions(mapJenisMatakuliah, "value", "label");
   const optionsProgramStudi = useSelectOptions(mapProdi, "value", "label");
   const optionsKelompokMatakuliah = useSelectOptions(contentOptions.kelompok_matakuliah, "id", "nama");

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_kurikulum_matakuliah_forms">
         <CardForms title="Mata Kuliah" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <BoneSuspense name="perkuliahan_kurikulum_matakuliah_forms_default_forms">
               <DefaultForms
                  form={form}
                  optionsTahunKurikulum={optionsTahunKurikulum}
                  optionsMappingJenisMatakuliah={optionsMappingJenisMatakuliah}
                  optionsProgramStudi={optionsProgramStudi}
                  optionsKelompokMatakuliah={optionsKelompokMatakuliah}
               />
            </BoneSuspense>
            <Separator className="mt-4" />
            <BoneSuspense name="perkuliahan_kurikulum_matakuliah_forms_dosen_penanggung_jawab_forms">
               <DosenPenanggungJawabForms form={form} />
            </BoneSuspense>
         </CardForms>
      </Skeleton>
   );
}
