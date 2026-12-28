import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { endpoint } from "../utils";
import { manajemenCapaianFormDefaults, transformManajemenCapaian } from "@/lib/types/manajemen_capaian";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { TahunKurikulum } from "@/lib/types/tahun_kurikulum";
import type { ProgramStudi } from "@/lib/types/program_studi";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useNavigate } from "react-router-dom";
import { Skeleton } from "boneyard-js/react";

export default function Index() {
   const navigate = useNavigate();

   const form = useAppForm({
      defaultValues: manajemenCapaianFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformManajemenCapaian({ ...value });
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      refetchQuery: [[endpoint]],
      redirect: false,
      onSuccessCallback: (res) => {
         const { success, data } = res;
         if (success && data?.id_manajemen_capaian && data?.redirect) {
            navigate(`${endpoint}/detail/${data.id_manajemen_capaian}`);
         }
      },
   });

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<{
      tahun_kurikulum: TahunKurikulum[];
      program_studi: ProgramStudi[];
   }>({
      endpoint,
      id: "options",
   });

   const mappingProdi = contentOptions?.program_studi?.map((item) => ({
      value: item.id,
      label: joinNullable(item.tingkat_pend.jenjang, item.nama),
   }));

   const optionsTahunKurikulum = useSelectOptions(contentOptions.tahun_kurikulum, "id", "tahun");
   const optionsProdi = useSelectOptions(mappingProdi, "value", "label");

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_kurikulum_manajemen_capaian_forms">
         <CardForms title="Manajemen Capaian" endpoint={endpoint} onSaveClick={form.handleSubmit} isPending={isPending}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="id_tahun_kurikulum"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) => notInList(val, optionsTahunKurikulum))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select col="2" label="Tahun Kurikulum" error={getFieldError(field)} options={optionsTahunKurikulum} />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="id_program_studi"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsProdi))(String(value)),
                        }}
                     >
                        {(field) => <field.Select col="4" label="Program Studi" error={getFieldError(field)} options={optionsProdi} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}
