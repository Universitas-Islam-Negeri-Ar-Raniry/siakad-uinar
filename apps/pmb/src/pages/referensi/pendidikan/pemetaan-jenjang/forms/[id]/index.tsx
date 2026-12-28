import CardForms from "@/components/card-forms";
import { PageTransition } from "@/components/page-transition";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldDescription, FieldError, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import {
   defaultValues,
   endpoint,
   groupJenjangPend,
   mapPemetaanJenjangToFormValues,
   type ContentOptions,
   type PemetaanJenjang,
} from "../../utils";

export default function Index() {
   const { id } = useParams();

   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PemetaanJenjang>({
      endpoint,
      id,
   });

   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit({ id_jenjang_pend: [...value.id_jenjang_pend].sort((a, b) => a - b) });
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

   const groups = useMemo(() => groupJenjangPend(contentOptions?.jenjang_pend ?? []), [contentOptions?.jenjang_pend]);

   useEffect(() => {
      if (isLoadingDetail || !contentDetail) return;
      form.reset({ ...defaultValues, ...mapPemetaanJenjangToFormValues(contentDetail) }, { keepDefaultValues: true });
   }, [contentDetail, form, isLoadingDetail]);

   const tingkat = contentDetail?.keterangan ? `${contentDetail.jenjang} (${contentDetail.keterangan})` : contentDetail?.jenjang;

   return (
      <PageTransition>
         <Skeleton loading={isLoadingOptions || isLoadingDetail} name="referensi_pendidikan_pemetaan_jenjang_forms">
            <CardForms title="Pemetaan Jenjang" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
               <FieldSet>
                  <div className="space-y-1">
                     <FieldLegend>Jenjang Pendidikan Asal {tingkat && `untuk ${tingkat}`}</FieldLegend>
                     <FieldDescription>
                        Pendaftar pada periode tingkat studi ini hanya dapat memilih jenjang pendidikan terakhir yang dicentang. Pilih
                        minimal satu.
                     </FieldDescription>
                  </div>
                  <form.Field
                     name="id_jenjang_pend"
                     validators={{
                        onChange: ({ value }) => (value.length === 0 ? "Pilih minimal satu jenjang pendidikan." : undefined),
                     }}
                  >
                     {(field) => {
                        const selected = new Set(field.state.value);
                        const toggle = (idJenjang: number, checked: boolean) => {
                           const next = checked ? [...selected, idJenjang] : field.state.value.filter((item) => item !== idJenjang);
                           field.handleChange(next);
                        };
                        const error = getFieldError(field);

                        return (
                           <FieldGroup className="gap-5">
                              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                 {groups.map((group) => (
                                    <div key={group.label} className="space-y-2.5 rounded-lg border p-4">
                                       <p className="text-sm font-medium text-foreground">{group.label}</p>
                                       <div className="space-y-2">
                                          {group.items.map((item) => {
                                             const checkboxId = `jenjang-pend-${item.id}`;
                                             return (
                                                <div key={item.id} className="flex items-center gap-2.5">
                                                   <Checkbox
                                                      id={checkboxId}
                                                      checked={selected.has(item.id)}
                                                      onCheckedChange={(checked) => toggle(item.id, checked === true)}
                                                      onBlur={field.handleBlur}
                                                      aria-invalid={Boolean(error)}
                                                   />
                                                   <Label htmlFor={checkboxId} className="font-normal">
                                                      {item.nama}
                                                   </Label>
                                                </div>
                                             );
                                          })}
                                       </div>
                                    </div>
                                 ))}
                              </div>
                              {error && <FieldError>{error}</FieldError>}
                           </FieldGroup>
                        );
                     }}
                  </form.Field>
               </FieldSet>
            </CardForms>
         </Skeleton>
      </PageTransition>
   );
}
