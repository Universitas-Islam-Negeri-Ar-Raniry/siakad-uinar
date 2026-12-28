import { withForm } from "@/hooks/form";
import { appformValues } from "../../utils";
import _ from "lodash";
import { Field, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { joinNullable } from "@/lib/utils";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export const SebaranProdi = withForm({
   defaultValues: appformValues,
   render: function Render({ form }) {
      return (
         <form.Field name="program_studi_yudisium" mode="array">
            {(value) => {
               const values = value.state?.value ?? [];

               const groupByFakultas = _.groupBy(values, "id_fakultas");

               return (
                  <FieldSet className="mt-4">
                     <FieldLegend>Sebaran Program Studi</FieldLegend>
                     <FieldGroup className="gap-1">
                        {Object.keys(groupByFakultas).map((id_fakultas, index) => {
                           const fakultas = values.find((e) => e.id_fakultas === id_fakultas);
                           const groupItems = groupByFakultas[id_fakultas];
                           const groupIndices = groupItems.map((item) =>
                              values.findIndex((v) => v.id_program_studi === item.id_program_studi),
                           );

                           return (
                              <div key={id_fakultas} className={index !== 0 ? "mt-4" : ""}>
                                 <form.Subscribe selector={(state) => state.values.program_studi_yudisium}>
                                    {(state) => {
                                       return (
                                          <div className="flex items-center gap-2">
                                             <FieldGroup>
                                                <Field orientation="horizontal">
                                                   <Checkbox
                                                      id={`fakultas-${id_fakultas}`}
                                                      checked={state
                                                         .filter((e) => e.id_fakultas === id_fakultas)
                                                         .some((e) => e.checked === true)}
                                                      onCheckedChange={(checked) => {
                                                         groupIndices.forEach((i) => {
                                                            form.setFieldValue(`program_studi_yudisium[${i}].checked`, checked === true);
                                                         });
                                                      }}
                                                   />
                                                   <Label htmlFor={`fakultas-${id_fakultas}`}>{fakultas?.fakultas.nama}</Label>
                                                </Field>
                                             </FieldGroup>
                                          </div>
                                       );
                                    }}
                                 </form.Subscribe>

                                 <div className="ml-6 mt-1 grid grid-cols-2 gap-x-10 gap-y-1">
                                    {groupItems.map((item) => {
                                       const realIdx = values.findIndex((v) => v.id_program_studi === item.id_program_studi);

                                       return (
                                          <form.AppField key={item.id_program_studi} name={`program_studi_yudisium[${realIdx}].checked`}>
                                             {(field) => (
                                                <field.Checkbox
                                                   checked={field.state.value}
                                                   onCheckedChange={(value: boolean | undefined) =>
                                                      form.setFieldValue(`program_studi_yudisium[${realIdx}].checked`, value === true)
                                                   }
                                                   className="justify-start!"
                                                   description={joinNullable(item.tingkat_pend.jenjang, item.nama)}
                                                />
                                             )}
                                          </form.AppField>
                                       );
                                    })}
                                 </div>
                              </div>
                           );
                        })}
                     </FieldGroup>
                  </FieldSet>
               );
            }}
         </form.Field>
      );
   },
});
