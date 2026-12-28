import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { defaultValues, type OptionItem } from "../../utils";

/** Pilihan jenis kebutuhan khusus; hanya ditampilkan untuk pendaftar berkebutuhan khusus. */
export const KebutuhanKhususField = withForm({
   defaultValues,
   props: {
      optionsKebutuhanKhusus: [] as OptionItem[],
   },
   render: function Render({ form, optionsKebutuhanKhusus }) {
      return (
         <form.AppField
            name="id_kebutuhan_khusus"
            validators={{
               onChangeListenTo: ["kebutuhan_khusus"],
               onChange: ({ value, fieldApi }) =>
                  fieldApi.form.getFieldValue("kebutuhan_khusus") === iya_tidak.IYA && value.length === 0
                     ? "Pilih minimal satu jenis kebutuhan khusus."
                     : undefined,
            }}
         >
            {(field) => {
               const error = getFieldError(field);
               const labelId = `${field.name}-label`;
               const selected = new Set(field.state.value);

               const toggle = (value: string, checked: boolean) => {
                  const next = new Set(selected);
                  if (checked) next.add(value);
                  else next.delete(value);
                  // Urutan mengikuti daftar pilihan agar payload stabil.
                  field.handleChange(optionsKebutuhanKhusus.map((item) => item.value).filter((item) => next.has(item)));
               };

               return (
                  <div className="row">
                     <Field className="col-12" data-invalid={!!error}>
                        <FieldContent>
                           <FieldLabel id={labelId}>
                              Jenis Kebutuhan Khusus
                              <span className="text-destructive">*</span>
                           </FieldLabel>
                           <div
                              role="group"
                              aria-labelledby={labelId}
                              className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3"
                           >
                              {optionsKebutuhanKhusus.map((item) => {
                                 const itemId = `${field.name}-${item.value}`;

                                 return (
                                    <Field key={item.value} orientation="horizontal" className="w-auto">
                                       <Checkbox
                                          id={itemId}
                                          checked={selected.has(item.value)}
                                          onCheckedChange={(checked) => toggle(item.value, checked === true)}
                                          onBlur={field.handleBlur}
                                          aria-invalid={!!error}
                                       />
                                       <FieldLabel htmlFor={itemId} className="cursor-pointer font-normal">
                                          {item.label}
                                       </FieldLabel>
                                    </Field>
                                 );
                              })}
                           </div>
                           {error && <FieldError>{error}</FieldError>}
                        </FieldContent>
                     </Field>
                  </div>
               );
            }}
         </form.AppField>
      );
   },
});
