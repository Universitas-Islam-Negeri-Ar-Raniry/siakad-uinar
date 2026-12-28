import { withForm } from "@/hooks/form";
import { appFormsValues } from "../../../../utils";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useState } from "react";
import { useCariPegawai } from "@/lib/simpeg";
import { useDeferredQuery } from "@/hooks/use-deferred-query";
import { useSelectOptions } from "@/lib/utils";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { getFieldError } from "@/hooks/get-field-error";
import { Separator } from "@/components/ui/separator";

export const FormsAddPembimbing = withForm({
   defaultValues: appFormsValues,
   render: function Render({ form }) {
      const [cariDosen, setCariDosen] = useState<string>("");

      const { data: daftarDosen } = useCariPegawai(useDeferredQuery(cariDosen));

      const optionsDosen = useSelectOptions(daftarDosen, "id", "id.nama");

      return (
         <>
            <Separator className="mt-4" />
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="nip"
                        validators={{
                           onChange: ({ value }) => {
                              if (value) {
                                 const selectedDosen = optionsDosen.find((e) => e.value === value);
                                 form.setFieldValue("nama", String(selectedDosen?.nama));
                              }

                              return composeValidators(required, (val) => notInList(val, optionsDosen))(String(value));
                           },
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              col="6"
                              label="Dosen Pembimbing"
                              onSearch={setCariDosen}
                              options={optionsDosen}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="pembimbing_ke"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Select
                              col="2"
                              label="Pembimbing Ke"
                              options={Array.from({ length: 9 }, (_, index) => {
                                 const value = String(index + 1);

                                 return {
                                    value,
                                    label: value,
                                 };
                              })}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </>
      );
   },
});
