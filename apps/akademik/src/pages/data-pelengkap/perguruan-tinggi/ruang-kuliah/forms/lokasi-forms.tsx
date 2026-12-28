import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList } from "@/hooks/validation-schema";
import { ruangKuliahFormDefaults } from "@/lib/types/ruang_kuliah";
import { useState } from "react";

export const LokasiForms = withForm({
   defaultValues: ruangKuliahFormDefaults,
   props: {
      optionsFakultas: [] as { value: string; label: string }[],
      optionsProdi: [] as { value: string; label: string; findKey?: string }[],
   },
   render: function Render({ form, optionsFakultas, optionsProdi }) {
      const [idFakultas, setIdFakultas] = useState<string>("");

      return (
         <FieldSet className="mt-4">
            <FieldLegend>Lokasi Ruangan</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_fakultas"
                     validators={{
                        onChange: ({ value }) => {
                           setIdFakultas(value);
                           form.setFieldValue("id_program_studi", "");

                           return composeValidators((val) => notInList(val, optionsFakultas))(String(value));
                        },
                     }}
                  >
                     {(field) => <field.Select col="6" label="Fakultas" error={getFieldError(field)} options={optionsFakultas} />}
                  </form.AppField>
                  <form.AppField
                     name="id_program_studi"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsProdi))(String(value)),
                     }}
                  >
                     {(field) => {
                        const filteredOptions = optionsProdi.filter((e) => String(e.findKey) === idFakultas);

                        return <field.Select col="6" label="Program Studi" error={getFieldError(field)} options={filteredOptions} />;
                     }}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
