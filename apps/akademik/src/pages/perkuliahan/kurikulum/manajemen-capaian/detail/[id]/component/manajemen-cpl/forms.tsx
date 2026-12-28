import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import type { KategoriCpl } from "@/lib/types/kategori_cpl";
import { mapManajemenCplToFormValues, type ManajemenCpl } from "@/lib/types/manajemen_cpl";
import { useSelectOptions } from "@/lib/utils";
import { initDefaultValue, type FormsValues } from "../../../../utils";
import { useEffect } from "react";

export const ManajemenCPLForms = withForm({
   defaultValues: initDefaultValue("manajemen-cpl") as FormsValues,
   props: {
      detailID: "" as string,
      endpoint: "" as string,
   },
   render: function Render({ form, detailID, endpoint }) {
      const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<{
         kategori_cpl: KategoriCpl[];
      }>({
         endpoint,
         id: "options",
      });

      const optionsKategoriCPL = useSelectOptions(contentOptions?.kategori_cpl, "id", "nama");

      const { isLoading: isLoadingEdit, content: contentDetail } = useGetQueryDetail<ManajemenCpl>({
         endpoint,
         id: detailID,
      });

      useEffect(() => {
         if (!isLoadingEdit && contentDetail) {
            form.reset(mapManajemenCplToFormValues(contentDetail), { keepDefaultValues: true });
         }
         return () => {};
      }, [contentDetail, form, isLoadingEdit]);

      if (isLoadingOptions || isLoadingEdit) {
         return <div>loading...</div>;
      }

      return (
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="kode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Kode CPL" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="target">
                     {(field) => <field.Input type="number" col="2" label="Target CPL" error={getFieldError(field)} onFocus={true} />}
                  </form.AppField>
                  <form.AppField
                     name="id_kategori_cpl"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsKategoriCPL))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Kategori" error={getFieldError(field)} options={optionsKategoriCPL} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="deskripsi"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.TextArea className="h-30" label="Deskripsi" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="deskripsi_en">
                     {(field) => <field.TextArea className="h-30" label="Deskripsi (EN)" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
