import { withForm } from "@/hooks/form";
import { appFormsValues, type ContentOptionsForms } from "../../utils";
import { enumToLabel, joinNullable, useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { level_syarat_yudisium } from "@/lib/types/level_syarat_yudisium";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useParams } from "react-router-dom";

export const DefaultForms = withForm({
   defaultValues: appFormsValues,
   props: {
      contentOptions: {} as ContentOptionsForms,
   },
   render: function Render({ form, contentOptions }) {
      const { id } = useParams();

      const optionsPeriode = useSelectOptions(contentOptions?.periode, "id_periode", "nama");
      const optionsLevel = useSelectOptions(
         Object.keys(level_syarat_yudisium).map((key) => ({
            value: key,
            label: enumToLabel(key).toUpperCase(),
         })),
         "value",
         "label",
      );
      const optionsFakultas = useSelectOptions(contentOptions?.fakultas, "id", "nama");
      const optionsProgramStudi = useSelectOptions(
         contentOptions?.program_studi?.map((item) => ({
            ...item,
            label: joinNullable(item.tingkat_pend.jenjang, item.nama),
         })),
         "id",
         "label",
      );

      return (
         <>
            <div className="row">
               <form.AppField
                  name="id_periode"
                  validators={{
                     onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPeriode))(String(value)),
                  }}
               >
                  {(field) => (
                     <field.Combobox
                        col="2"
                        label="Periode Akademik"
                        options={optionsPeriode}
                        error={getFieldError(field)}
                        disabled={Boolean(id)}
                     />
                  )}
               </form.AppField>
               <form.AppField
                  name="level"
                  validators={{
                     onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsLevel))(String(value)),
                  }}
               >
                  {(field) => (
                     <field.Select col="2" label="Level" options={optionsLevel} error={getFieldError(field)} disabled={Boolean(id)} />
                  )}
               </form.AppField>
               <form.AppField
                  name="id_fakultas"
                  validators={{
                     onChangeListenTo: ["level"],
                     onChange: ({ value, fieldApi }) => {
                        if (fieldApi.form.getFieldValue("level") === "fakultas") {
                           return composeValidators(required, (val) => notInList(val, optionsFakultas))(String(value));
                        }
                        return composeValidators((val) => notInList(val, optionsFakultas))(String(value));
                     },
                  }}
               >
                  {(field) => (
                     <field.Combobox
                        col="4"
                        label="Fakultas"
                        options={optionsFakultas}
                        error={getFieldError(field)}
                        disabled={Boolean(id)}
                     />
                  )}
               </form.AppField>
               <form.AppField
                  name="id_program_studi"
                  validators={{
                     onChangeListenTo: ["level"],
                     onChange: ({ value, fieldApi }) => {
                        if (fieldApi.form.getFieldValue("level") === "program_studi") {
                           return composeValidators(required, (val) => notInList(val, optionsProgramStudi))(String(value));
                        }
                        return composeValidators((val) => notInList(val, optionsProgramStudi))(String(value));
                     },
                  }}
               >
                  {(field) => (
                     <field.Combobox
                        col="4"
                        label="Program Studi"
                        options={optionsProgramStudi}
                        error={getFieldError(field)}
                        disabled={Boolean(id)}
                     />
                  )}
               </form.AppField>
            </div>
         </>
      );
   },
});
