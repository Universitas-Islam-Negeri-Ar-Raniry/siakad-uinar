import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { appFormValuesDetail, endpoint, type ContentOptionsPembimbing } from "../../../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { useEffect } from "react";
import { composeValidators, notInList, required, validEmail } from "@/hooks/validation-schema";
import { mapPembimbingKegiatanPendukungToFormValues, type PembimbingKegiatanPendukung } from "@/lib/types/pembimbing_kegiatan_pendukung";
import { Skeleton } from "boneyard-js/react";
import { Separator } from "@/components/ui/separator";

export const FormPembimbingEdit = withForm({
   defaultValues: appFormValuesDetail,
   props: {
      detailID: "" as string,
   },
   render: function Render({ form, detailID }) {
      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptionsPembimbing>({
         endpoint: `${endpoint}/pembimbing`,
         id: "options-forms",
      });

      const optionsJenisPembimbing = useSelectOptions(contentOptions?.jenis_pembimbing ?? [], "id", "nama");

      const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<PembimbingKegiatanPendukung>({
         endpoint: `${endpoint}/pembimbing`,
         id: detailID,
      });

      useEffect(() => {
         if (isLoadingDetail || !contentDetail) return;
         form.reset(
            {
               ...appFormValuesDetail,
               ...mapPembimbingKegiatanPendukungToFormValues(contentDetail),
            },
            { keepDefaultValues: true },
         );

         return () => {};
      }, [contentDetail, form, isLoadingDetail]);

      return (
         <Skeleton
            loading={isLoadingOptions || isLoadingDetail}
            className="mt-4"
            name="perkuliahan_kegiatan_pendukung_detail_pembimbing_forms"
         >
            <Separator className="mt-4" />
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="id_jenis_pembimbing"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) => notInList(val, optionsJenisPembimbing))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select col="2" label="Jenis Pembimbing" error={getFieldError(field)} options={optionsJenisPembimbing} />
                        )}
                     </form.AppField>
                     <form.AppField name="nip_pembimbing">
                        {(field) => (
                           <field.Combobox
                              col="4"
                              label="Pembimbing"
                              error={getFieldError(field)}
                              options={[
                                 {
                                    value: String(contentDetail?.nip_pembimbing),
                                    label: joinNullable(contentDetail?.nip_pembimbing, contentDetail?.nama_pembimbing),
                                 },
                              ]}
                              disabled={true}
                           />
                        )}
                     </form.AppField>
                     <form.AppField name="no_telepon">{(field) => <field.Input col="2" label="No. Telepon" />}</form.AppField>
                     <form.AppField
                        name="email"
                        validators={{
                           onChange: ({ value }) => composeValidators(validEmail)(String(value)),
                        }}
                     >
                        {(field) => <field.Input col="3" label="Email" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="pembimbing_ke"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select
                              col="1"
                              label="Pembimbing Ke"
                              error={getFieldError(field)}
                              options={Array.from({ length: 9 }, (_, index) => ({
                                 value: String(index + 1),
                                 label: String(index + 1),
                              }))}
                           />
                        )}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
