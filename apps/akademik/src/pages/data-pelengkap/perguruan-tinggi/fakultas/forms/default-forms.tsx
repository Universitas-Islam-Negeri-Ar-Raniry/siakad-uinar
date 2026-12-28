import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { defaultValues } from "../utils";
import { composeValidators, required } from "@/hooks/validation-schema";

export const DefaultForms = withForm({
   defaultValues: defaultValues,
   props: {},
   render: function Render({ form }) {
      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="kode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Kode Fakultas" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="3" label="Nama Fakultas" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama_en"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="3" label="Nama Fakultas (EN)" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama_singkat"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Singkatan" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="alamat">
                     {(field) => <field.Input col="6" label="Alamat Fakultas" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="telepon">
                     {(field) => <field.Input col="2" label="Nomor Telepon" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
