import CardForms from "@/components/card-forms";
import { endpoint, type ContentOptions } from "../../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { aturanProposalFormDefaults, mapAturanProposalToFormValues, transformAturanProposal } from "@/lib/types/aturan_proposal";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useCallback, useEffect } from "react";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";
import { useParams } from "react-router-dom";
import { Skeleton } from "boneyard-js/react";

export default function Index() {
   const { id } = useParams();

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options-forms",
   });

   const form = useAppForm({
      defaultValues: aturanProposalFormDefaults,
      onSubmit: ({ value }) => {
         onSubmit(transformAturanProposal({ ...value }));
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id,
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const optionsJenisAktivitas = useSelectOptions(contentOptions?.jenis_aktivitas_mahasiswa, "id", "nama");
   const optionsProgramStudi = useSelectOptions(
      contentOptions?.program_studi?.map((item) => ({
         value: String(item.id),
         label: joinNullable(item.tingkat_pend.jenjang, item.nama),
      })),
      "value",
      "label",
   );

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail({
      endpoint,
      id,
   });

   useEffect(() => {
      if (contentDetail && !isLoadingDetail && !isLoadingOptions) {
         form.reset(mapAturanProposalToFormValues(contentDetail), { keepDefaultValues: true });
      }
      return () => {};
   }, [contentDetail, form, isLoadingDetail, isLoadingOptions]);

   return (
      <Skeleton loading={isLoadingOptions || isLoadingDetail} name="perkuliahan_proposal_tugas_akhir_aturan_forms">
         <CardForms title="Pengaturan Tahap dan Syarat Ujian" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <FieldSet>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="id_periode"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select
                              col="2"
                              name="id_periode"
                              label="Periode"
                              disabled={true}
                              error={getFieldError(field)}
                              options={[{ value: String(contentOptions.periode?.id_periode), label: contentOptions.periode?.nama }]}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="id_program_studi"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              col="3"
                              name="id_program_studi"
                              label="Program Studi"
                              error={getFieldError(field)}
                              options={optionsProgramStudi}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="id_jenis_aktivitas_mahasiswa"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              col="3"
                              name="id_jenis_aktivitas_mahasiswa"
                              label="Jenis Aktivitas"
                              error={getFieldError(field)}
                              options={optionsJenisAktivitas}
                           />
                        )}
                     </form.AppField>
                     <form.AppField name="minimal_sks_lulus">
                        {(field) => <field.Input type="number" col="2" label="Minimal SKS Lulus" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
                  <p className="text-muted-foreground text-sm">
                     Mahasiswa bisa mengajukan proposal bila SKS lulusnya mencapai batas ini. Kosongkan bila pengajuan belum dibuka.
                  </p>
               </FieldGroup>
            </FieldSet>
         </CardForms>
      </Skeleton>
   );
}
