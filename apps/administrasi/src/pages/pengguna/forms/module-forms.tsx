import { withForm } from "@/hooks/form";
import { defaultValues } from "../utils";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel, FieldSet, FieldTitle } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { modules } from "@/lib/module";
import { penggunaModuleAksesFormDefaults } from "@/lib/types/pengguna_module_akses";
import { getFieldError } from "@/hooks/get-field-error";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

export const ModuleForms = withForm({
   defaultValues,
   render: function Render({ form }) {
      useEffect(() => {
         const existing = (form.state.values?.pengguna_module_akses ?? []) as Array<{ id?: string; module_slug?: string; checked?: boolean }>;

         form.setFieldValue(
            "pengguna_module_akses",
            modules.map((item) => {
               const found = existing.find((entry) => entry?.id === item.id || entry?.module_slug === item.id);
               return {
                  ...penggunaModuleAksesFormDefaults,
                  module_slug: item.id,
                  checked: Boolean(found?.checked),
                  id: item.id,
                  title: item.title,
                  description: item.description,
               };
            }),
         );
      }, [form]);

      return (
         <form.Subscribe selector={(state) => state.values.role_akses}>
            {(role_akses) => {
               if (!["super_admin", "operator"].includes(role_akses)) {
                  return null;
               }

               return (
                  <form.Field mode="array" name="pengguna_module_akses">
                     {(field) => {
                        const value = field.state.value ?? [];
                        const fieldError = getFieldError(field);

                        return (
                           <FieldSet className={cn("mt-4", fieldError && "border border-destructive rounded-md p-2")}>
                              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                                 {value.map((item, index) => {
                                    return (
                                       <FieldLabel key={item.id}>
                                          <Field orientation="horizontal">
                                             <form.AppField name={`pengguna_module_akses[${index}].checked`}>
                                                {(subField) => (
                                                   <Checkbox
                                                      id={`pengguna-module-${item.id}`}
                                                      checked={Boolean(subField.state.value)}
                                                      onCheckedChange={(checked) => subField.handleChange(checked === true)}
                                                      onBlur={subField.handleBlur}
                                                   />
                                                )}
                                             </form.AppField>
                                             <FieldContent>
                                                <FieldTitle>{item.title}</FieldTitle>
                                                <FieldDescription>{item.description}</FieldDescription>
                                             </FieldContent>
                                          </Field>
                                       </FieldLabel>
                                    );
                                 })}
                              </div>
                              {fieldError && <FieldError>{fieldError}</FieldError>}
                           </FieldSet>
                        );
                     }}
                  </form.Field>
               );
            }}
         </form.Subscribe>
      );
   },
});
