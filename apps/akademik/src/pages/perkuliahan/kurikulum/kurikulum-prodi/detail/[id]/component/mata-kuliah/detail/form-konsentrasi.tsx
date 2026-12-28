/* eslint-disable @typescript-eslint/no-explicit-any */
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { formDefaultValues } from "../../../utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const FormKonsentrasi = withForm({
   defaultValues: formDefaultValues("matakuliah-kurikulum"),
   render: function Render({ form }) {
      return (
         <FieldSet>
            <FieldLegend>Konsentrasi Mata Kuliah</FieldLegend>
            <FieldGroup className="gap-3">
               <Table className="w-full border-collapse [&_th]:border [&_td]:border">
                  <TableHeader>
                     <TableRow className="h-8 font-medium text-gray-500 tracking-wider bg-muted/30 uppercase">
                        <TableHead className="w-15 text-center whitespace-normal wrap-break-words align-middle h-8"></TableHead>
                        <TableHead className="whitespace-normal wrap-break-words align-middle h-8">konsentrasi</TableHead>
                     </TableRow>
                  </TableHeader>
                  <TableBody>
                     <form.Field name="konsentrasi" mode="array">
                        {(field: any) => {
                           const items = (field.state.value ?? []) as { id: string; nama: string; checked: boolean }[];

                           return items.map((item, i) => {
                              return (
                                 <TableRow key={item.id}>
                                    <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
                                       <form.AppField name={`konsentrasi[${i}].checked`}>
                                          {(subField: any) => {
                                             return (
                                                <div className="flex justify-center">
                                                   <subField.Checkbox
                                                      groupClassName="m-0 p-0"
                                                      checked={subField.state.value}
                                                      onCheckedChange={(value: boolean | undefined) =>
                                                         form.setFieldValue(`konsentrasi[${i}].checked`, value === true)
                                                      }
                                                   />
                                                </div>
                                             );
                                          }}
                                       </form.AppField>
                                    </TableCell>
                                    <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words">{item.nama}</TableCell>
                                 </TableRow>
                              );
                           });
                        }}
                     </form.Field>
                  </TableBody>
               </Table>
            </FieldGroup>
         </FieldSet>
      );
   },
});
