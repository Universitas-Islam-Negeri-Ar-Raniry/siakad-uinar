import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { detailDefaultValues, type DetailFormValues } from "../../../../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useEffect } from "react";
import { mapKontrakKuliahToFormValues, type KontrakKuliah } from "@/lib/types/kontrak_kuliah";
import { decode } from "html-entities";
import { Skeleton } from "boneyard-js/react";

export const KontrakKuliahForms = withForm({
   defaultValues: detailDefaultValues("kontrak-kuliah") as DetailFormValues,
   props: {
      endpoint: "" as string,
      id: "" as string,
   },
   render: function Render({ form, endpoint, id }) {
      const { isLoading, content } = useGetQueryDetail<KontrakKuliah>({
         endpoint,
         params: {
            id_kelas_kuliah: String(id),
         },
      });

      useEffect(() => {
         const base = mapKontrakKuliahToFormValues(content);

         form.reset({
            ...base,
            isi_kontrak: decode(base.isi_kontrak),
         });
      }, [content, form]);

      return (
         <Skeleton loading={isLoading} className="mt-4" boneClass="perkuliahan_kelas_kelas_kuliah_detail_kontrak_kuliah_forms">
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField name="isi_kontrak">{(field) => <field.TinymceEditor label="Isi Kontrak Kuliah" />}</form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="dokumen">{(field) => <field.Input label="Link Dokumen Kontrak Kuliah" />}</form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
