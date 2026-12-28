import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { appFormsValues, type ContentOptions } from "../../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { useSelectOptions } from "@/lib/utils";
import { composeValidators, notInList } from "@/hooks/validation-schema";

export const WaliForms = withForm({
   defaultValues: appFormsValues,
   props: {
      contentOptions: {} as ContentOptions,
   },
   render: function Render({ form, contentOptions }) {
      const optionsJenjangPendidikan = useSelectOptions(contentOptions?.jenjang_pend, "id", "nama");
      const optionsPekerjaan = useSelectOptions(contentOptions?.pekerjaan, "id", "nama");
      const optionsPenghasilan = useSelectOptions(contentOptions?.penghasilan, "id", "nama");

      return (
         <FieldSet>
            <FieldLegend>Wali</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="wali.nama">
                     {(field) => <field.Input label="Nama Wali" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="wali.tanggal_lahir">
                     {(field) => <field.DatePicker label="Tanggal Lahir Wali" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="wali.id_pendidikan"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsJenjangPendidikan))(String(value)),
                     }}
                  >
                     {(field) => <field.Select label="Pendidikan Wali" error={getFieldError(field)} options={optionsJenjangPendidikan} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="wali.id_pekerjaan"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsPekerjaan))(String(value)),
                     }}
                  >
                     {(field) => <field.Select label="Pekerjaan Wali" error={getFieldError(field)} options={optionsPekerjaan} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="wali.id_penghasilan"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsPenghasilan))(String(value)),
                     }}
                  >
                     {(field) => <field.Select label="Penghasilan Wali" error={getFieldError(field)} options={optionsPenghasilan} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
