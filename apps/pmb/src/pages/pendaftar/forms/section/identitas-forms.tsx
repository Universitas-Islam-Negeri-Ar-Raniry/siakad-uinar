import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { defaultValues, exactDigits, rangeDigits, type OptionItem } from "../../utils";

export const IdentitasForms = withForm({
   defaultValues,
   props: {
      optionsNegara: [] as OptionItem[],
   },
   render: function Render({ form, optionsNegara }) {
      return (
         <FieldSet>
            <div className="space-y-1">
               <FieldLegend>Nomor Identitas</FieldLegend>
               <FieldDescription>Isi dengan angka saja, tanpa spasi atau tanda baca.</FieldDescription>
            </div>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="nik"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, exactDigits(16))(String(value).trim()),
                     }}
                  >
                     {(field) => (
                        <field.Input label="NIK" col="3" required maxLength={16} placeholder="16 digit" error={getFieldError(field)} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="nomor_kk"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, exactDigits(16))(String(value).trim()),
                     }}
                  >
                     {(field) => (
                        <field.Input
                           label="Nomor Kartu Keluarga"
                           col="3"
                           required
                           maxLength={16}
                           placeholder="16 digit"
                           error={getFieldError(field)}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="nisn"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, exactDigits(10))(String(value).trim()),
                     }}
                  >
                     {(field) => (
                        <field.Input label="NISN" col="2" required maxLength={10} placeholder="10 digit" error={getFieldError(field)} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="npwp"
                     validators={{
                        onChange: ({ value }) => rangeDigits(15, 16)(String(value).trim()),
                     }}
                  >
                     {(field) => <field.Input label="NPWP" col="2" maxLength={16} placeholder="15–16 digit" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="id_negara"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsNegara))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox label="Kewarganegaraan" col="2" required options={optionsNegara} error={getFieldError(field)} />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
