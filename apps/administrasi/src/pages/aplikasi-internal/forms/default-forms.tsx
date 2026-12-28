import { Checkbox } from "@/components/ui/checkbox";
import {
   Field,
   FieldContent,
   FieldDescription,
   FieldError,
   FieldGroup,
   FieldLabel,
   FieldLegend,
   FieldSet,
   FieldTitle,
} from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { daftarIzin, defaultValues } from "../utils";

export const DefaultForms = withForm({
   defaultValues,
   render: function Render({ form }) {
      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="nama">
                     {(field) => <field.Input label="Nama Aplikasi" col="4" maxLength={100} error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="penanggung_jawab">
                     {(field) => <field.Input label="Penanggung Jawab" col="4" maxLength={150} error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="batas_per_menit">
                     {(field) => <field.Input label="Batas Permintaan per Menit" type="number" col="4" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <form.Field name="izin">
                  {(field) => {
                     const error = getFieldError(field);

                     return (
                        <FieldSet>
                           <FieldLegend variant="label">Izin</FieldLegend>
                           <div className="grid gap-3 md:grid-cols-3">
                              {daftarIzin.map((item) => (
                                 <FieldLabel key={item.id} htmlFor={`izin-${item.id}`}>
                                    <Field orientation="horizontal">
                                       <Checkbox
                                          id={`izin-${item.id}`}
                                          checked={field.state.value.includes(item.id)}
                                          onCheckedChange={(checked) =>
                                             field.handleChange((lama) =>
                                                checked === true ? [...lama, item.id] : lama.filter((izin) => izin !== item.id),
                                             )
                                          }
                                          onBlur={field.handleBlur}
                                       />
                                       <FieldContent>
                                          <FieldTitle>{item.title}</FieldTitle>
                                          <FieldDescription>{item.description}</FieldDescription>
                                       </FieldContent>
                                    </Field>
                                 </FieldLabel>
                              ))}
                           </div>
                           {error && <FieldError>{error}</FieldError>}
                        </FieldSet>
                     );
                  }}
               </form.Field>
            </FieldGroup>
         </FieldSet>
      );
   },
});
