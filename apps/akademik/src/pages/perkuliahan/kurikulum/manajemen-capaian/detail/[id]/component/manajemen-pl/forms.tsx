import { withForm } from "@/hooks/form";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { getFieldError } from "@/hooks/get-field-error";
import { mapManajemenPlToFormValues, type ManajemenPl } from "@/lib/types/manajemen_pl";
import { composeValidators, required } from "@/hooks/validation-schema";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { decode } from "html-entities";
import { htmlBrToNewline } from "@/lib/utils";
import { initDefaultValue, type FormsValues } from "../../../../utils";
import { useEffect } from "react";
import { Skeleton } from "boneyard-js/react";

export const ManajemenPLForms = withForm({
   defaultValues: initDefaultValue("manajemen-pl") as FormsValues,
   props: {
      detailID: "" as string,
      endpoint: "" as string,
   },
   render: function Render({ form, detailID, endpoint }) {
      const { content: contentEdit, isLoading: isLoadingEdit } = useGetQueryDetail<ManajemenPl>({
         endpoint,
         id: detailID,
      });

      useEffect(() => {
         if (!contentEdit || isLoadingEdit) return;

         const res = contentEdit;
         const base = mapManajemenPlToFormValues({
            ...res,
            profil_lulusan: htmlBrToNewline(decode(res.profil_lulusan)),
            deskripsi: htmlBrToNewline(decode(res.deskripsi)),
            deskripsi_en: htmlBrToNewline(decode(res.deskripsi_en)),
            profesi_lulusan: htmlBrToNewline(decode(res.profesi_lulusan)),
         });
         form.reset(base);
      }, [contentEdit, form, isLoadingEdit]);

      return (
         <Skeleton loading={isLoadingEdit} name="perkuliahan_kurikulum_manajemen_capaian_detail_manajemen_pl_forms" className="mt-4">
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="kode"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.Input col="2" label="Kode PL" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="profil_lulusan"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.TextArea label="Profil Lulusan" error={getFieldError(field)} className="h-30" />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="deskripsi"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.TextArea label="Deskripsi Profil Lulusan" error={getFieldError(field)} className="h-30" />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="deskripsi_en">
                        {(field) => <field.TextArea label="Deskripsi Profil Lulusan (EN)" error={getFieldError(field)} className="h-30" />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="profesi_lulusan"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.TextArea label="Profesi Lulusan" error={getFieldError(field)} className="h-30" />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
