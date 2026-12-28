import { withForm } from "@/hooks/form";
import { appFormValues, endpoint, type ContentOptions } from "../../../../utils";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { getFieldError } from "@/hooks/get-field-error";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useEffect } from "react";

export const FormsSyaratProposal = withForm({
   defaultValues: appFormValues,
   props: {
      id_aturan_proposal: "" as string,
      id_tahap_aturan_proposal: "" as string,
   },
   render: function Render({ form, id_aturan_proposal, id_tahap_aturan_proposal }) {
      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
         endpoint,
         id: "syarat-proposal-options",
         params: { id_aturan_proposal },
      });

      const optionsReferensiTugasAkhir = useSelectOptions(contentOptions?.referensi_tugas_akhir, "id", "nama");
      const optionsIyaTidak = useSelectOptions(
         Object.keys(iya_tidak).map((key) => ({
            value: key,
            label: enumToLabel(key),
         })),
         "value",
         "label",
      );

      useEffect(() => {
         if (id_tahap_aturan_proposal) {
            form.reset(
               {
                  ...appFormValues,
                  id_tahap_aturan_proposal,
               },
               { keepDefaultValues: true },
            );
         }

         return () => {};
      }, [form, id_tahap_aturan_proposal]);

      if (isLoadingOptions) {
         return <div>loading...</div>;
      }

      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_referensi_tugas_akhir"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) => notInList(val, optionsReferensiTugasAkhir))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox col="6" label="Nama Syarat" error={getFieldError(field)} options={optionsReferensiTugasAkhir} />
                     )}
                  </form.AppField>
                  <form.AppField name="keterangan">
                     {(field) => <field.Input col="6" label="Keterangan" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="upload_berkas"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Upload Berkas" error={getFieldError(field)} options={optionsIyaTidak} />}
                  </form.AppField>
                  <form.AppField name="jumlah_dokumen">
                     {(field) => (
                        <field.Input col="2" label="Jumlah Dokumen" error={getFieldError(field)} options={optionsIyaTidak} type="number" />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="aktif"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="1" label="Aktif" error={getFieldError(field)} options={optionsIyaTidak} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
