import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { FieldDescription, FieldGroup, FieldLegend, FieldSeparator, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useCallback, useEffect } from "react";
import { defaultValues, endpoint, optionsKelulusan, pengaturanFields, transformPayload } from "../../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { Skeleton } from "boneyard-js/react";
import { useParams } from "react-router-dom";
import { mapJenisSeleksiToFormValues, type JenisSeleksi } from "@/lib/types/jenis_seleksi";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<JenisSeleksi>({
      endpoint,
      id,
   });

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
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   useEffect(() => {
      if (isLoadingDetail || !contentDetail) return;
      form.reset(
         {
            ...defaultValues,
            ...mapJenisSeleksiToFormValues(contentDetail),
         },
         { keepDefaultValues: true },
      );
   }, [contentDetail, form, isLoadingDetail]);

   return (
      <PageTransition>
         <Skeleton loading={isLoadingDetail} name="referensi_seleksi_jenis_seleksi_forms">
            <CardForms title="Jenis Seleksi" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <FieldSet>
                  <div className="space-y-1">
                     <FieldLegend>Informasi Jenis Seleksi</FieldLegend>
                     <FieldDescription>Kolom bertanda * wajib diisi.</FieldDescription>
                  </div>
                  <FieldGroup className="gap-3">
                     <div className="row">
                        <form.AppField
                           name="kode"
                           validators={{
                              onChange: ({ value }) => composeValidators(required)(String(value)),
                           }}
                        >
                           {(field) => <field.Input label="Kode" col="3" required placeholder="Contoh: TPA" error={getFieldError(field)} />}
                        </form.AppField>
                        <form.AppField
                           name="nama"
                           validators={{
                              onChange: ({ value }) => composeValidators(required)(String(value)),
                           }}
                        >
                           {(field) => (
                              <field.Input
                                 label="Nama Jenis Seleksi"
                                 col="6"
                                 required
                                 placeholder="Contoh: Tes Potensi Akademik"
                                 error={getFieldError(field)}
                              />
                           )}
                        </form.AppField>
                        <form.AppField
                           name="kelulusan"
                           validators={{
                              onChange: ({ value }) =>
                                 composeValidators(required, (val) => notInList(val, optionsKelulusan))(String(value)),
                           }}
                        >
                           {(field) => (
                              <field.Select label="Kelulusan" col="3" required options={optionsKelulusan} error={getFieldError(field)} />
                           )}
                        </form.AppField>
                     </div>
                  </FieldGroup>
               </FieldSet>

               <FieldSeparator className="my-6" />

               <FieldSet>
                  <div className="space-y-1">
                     <FieldLegend>Pengaturan Seleksi</FieldLegend>
                     <FieldDescription>Atur ketentuan pelaksanaan untuk jenis seleksi ini.</FieldDescription>
                  </div>
                  <FieldGroup className="gap-3">
                     <div className="row">
                        {pengaturanFields.map((item) => (
                           <form.AppField key={item.name} name={item.name}>
                              {(field) => (
                                 <div className="col-12 col-md-4 mb-3">
                                    <div className="rounded-lg border border-border transition-colors has-data-checked:border-primary has-data-checked:bg-primary/5">
                                       <field.Checkbox
                                          description={item.label}
                                          groupClassName="m-0 py-2.5"
                                          className="justify-start px-3"
                                          checked={field.state.value === "IYA"}
                                          onCheckedChange={(value) => field.handleChange(value ? "IYA" : "TIDAK")}
                                       />
                                    </div>
                                 </div>
                              )}
                           </form.AppField>
                        ))}
                     </div>
                  </FieldGroup>
               </FieldSet>
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
