import { withForm } from "@/hooks/form";
import { appFormValues, type ContentOptionsForms } from "../utils";
import { Field, FieldContent, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { getFieldError } from "@/hooks/get-field-error";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { Input } from "@/components/ui/input";

export const DataBaru = withForm({
   defaultValues: appFormValues,
   props: {
      contentOptions: {} as ContentOptionsForms,
   },
   render: function Render({ form, contentOptions }) {
      const optionsProgramStudi = useSelectOptions(
         contentOptions?.program_studi?.map((item) => ({
            value: String(item.id),
            label: joinNullable(item.tingkat_pend.jenjang, item.nama),
            id_jenjang_pend: item.id_jenjang_pend,
         })) ?? [],
         "value",
         "label",
         {
            id_jenjang_pend: "id_jenjang_pend",
         },
      );

      return (
         <>
            <FieldSet>
               <FieldLegend>
                  <h3 className="text-sm font-semibold">Data Perpindahan</h3>
                  <p className="text-sm text-muted-foreground">Data identitas dan program studi baru.</p>
               </FieldLegend>
            </FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="nim_baru">{(field) => <field.Input label="NIM Baru" error={getFieldError(field)} />}</form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="id_prodi_tujuan">
                     {(field) => <field.Combobox label="Program Studi Tujuan" error={getFieldError(field)} options={optionsProgramStudi} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <Field className="col-12">
                     <FieldContent>
                        <FieldLabel>Periode Masuk</FieldLabel>
                        <Input placeholder="Periode Masuk" readOnly={true} value={contentOptions?.periode?.nama} />
                     </FieldContent>
                  </Field>
               </div>
            </FieldGroup>
         </>
      );
   },
});
