import CardForms from "@/components/card-forms";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { endpoint } from "../../utils";
import {
   kurikulumProdiFormDefaults,
   mapKurikulumProdiToFormValues,
   transformKurikulumProdi,
   type KurikulumProdi,
} from "@/lib/types/kurikulum_prodi";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { TahunKurikulum } from "@/lib/types/tahun_kurikulum";
import { enumToLabel, joinNullable, useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import type { ProgramStudi } from "@/lib/types/program_studi";
import { jenis_kurikulum } from "@/lib/types/jenis_kurikulum";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useNavigate, useParams } from "react-router-dom";
import { useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { Skeleton } from "boneyard-js/react";

export default function Index() {
   const { id } = useParams();
   const navigate = useNavigate();

   const form = useAppForm({
      defaultValues: kurikulumProdiFormDefaults,
      onSubmit: ({ value }) => {
         const payload = transformKurikulumProdi({ ...value });
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
      redirect: false,
      onSuccessCallback: (res) => {
         const { success, data } = res;
         if (success && data?.id_kurikulum_prodi && data?.redirect) {
            navigate(`${endpoint}/detail/${data.id_kurikulum_prodi}`);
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

   const optoinsTahunKurikulum = useSelectOptions(contentOptions.tahun_kurikulum, "id", "tahun");
   const optionsProdi = useSelectOptions(mappingProdi, "value", "label");

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<KurikulumProdi>({
      endpoint,
      id,
   });

   useEffect(() => {
      if (!isLoadingDetail && contentDetail) {
         form.reset(mapKurikulumProdiToFormValues(contentDetail), { keepDefaultValues: true });
      }

      return () => {};
   }, [contentDetail, form, isLoadingDetail]);

   return (
      <Skeleton loading={isLoadingOptions || isLoadingDetail} name="perkuliahan_kurikulum_kurikulum_prodi_forms">
         <CardForms title="Kurikulum Program Studi" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="id_tahun_kurikulum"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) => notInList(val, optoinsTahunKurikulum))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              col="2"
                              label="Tahun Kurikulum"
                              error={getFieldError(field)}
                              options={optoinsTahunKurikulum}
                              disabled={true}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="id_program_studi"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsProdi))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select
                              col="4"
                              label="Program Studi"
                              error={getFieldError(field)}
                              options={optionsProdi}
                              disabled={true}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="jenis"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) =>
                                 notInList(
                                    val,
                                    Object.keys(jenis_kurikulum).map((item) => ({ value: item, label: enumToLabel(item) })),
                                 ),
                              )(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select
                              col="2"
                              label="Jenis Kurikulum"
                              error={getFieldError(field)}
                              options={Object.keys(jenis_kurikulum).map((item) => ({
                                 value: item,
                                 label: enumToLabel(item).toUpperCase(),
                              }))}
                           />
                        )}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}
