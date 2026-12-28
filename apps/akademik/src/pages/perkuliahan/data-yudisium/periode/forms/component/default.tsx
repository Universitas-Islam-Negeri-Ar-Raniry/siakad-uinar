import { withForm } from "@/hooks/form";
import { appformValues, type FormsContentOptions } from "../../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { status_periode_yudisium } from "@/lib/types/status_periode_yudisium";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useParams } from "react-router-dom";

export const DefaultForms = withForm({
   defaultValues: appformValues,
   props: {
      contentOptions: {} as FormsContentOptions,
   },
   render: function Rendre({ form, contentOptions }) {
      const { id } = useParams();

      const optionsPeriode = useSelectOptions(contentOptions?.periode, "id_periode", "nama");
      const optionsStatus = useSelectOptions(
         Object.keys(status_periode_yudisium).map((key) => ({
            value: key,
            label: enumToLabel(key).toUpperCase(),
         })),
         "value",
         "label",
      );
      const optionsIyaTidak = useSelectOptions(
         Object.keys(iya_tidak).map((key) => ({
            value: key,
            label: enumToLabel(key).toUpperCase(),
         })),
         "value",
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
                  name="nama"
                  validators={{
                     onChange: ({ value }) => composeValidators(required)(String(value)),
                  }}
               >
                  {(field) => <field.Input col="10" label="Nama Periode Yudisium" error={getFieldError(field)} />}
               </form.AppField>
            </div>
            <div className="row">
               <form.AppField
                  name="tanggal_awal_pendaftaran"
                  validators={{
                     onChange: ({ value }) => composeValidators(required)(String(value)),
                  }}
               >
                  {(field) => <field.DatePicker col="2" label="Tanggal Awal Pendaftaran" error={getFieldError(field)} />}
               </form.AppField>
               <form.AppField
                  name="tanggal_akhir_pendaftaran"
                  validators={{
                     onChange: ({ value }) => composeValidators(required)(String(value)),
                  }}
               >
                  {(field) => <field.DatePicker col="2" label="Tanggal Akhir Pendaftaran" error={getFieldError(field)} />}
               </form.AppField>
               <form.AppField
                  name="status"
                  validators={{
                     onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsStatus))(String(value)),
                  }}
               >
                  {(field) => <field.Select col="2" label="status" options={optionsStatus} error={getFieldError(field)} />}
               </form.AppField>
               <form.AppField
                  name="predikat_otomatis"
                  validators={{
                     onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                  }}
               >
                  {(field) => <field.Select col="2" label="Predikat Otomatis" options={optionsIyaTidak} error={getFieldError(field)} />}
               </form.AppField>
            </div>
         </>
      );
   },
});
