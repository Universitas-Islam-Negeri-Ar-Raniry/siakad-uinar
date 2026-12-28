import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { formDefaultValues, type PrasyaratMatakuliahKurikulumFormValue } from "../../../utils";
import type { SkalaNilai } from "@/lib/types/skala_nilai";
import type { Matakuliah } from "@/lib/types/matakuliah";
import type { JenisSyaratMatkulPrasyarat } from "@/lib/types/jenis_syarat_matkul_prasyarat";
import type { KonsentrasiProgramStudi } from "@/lib/types/konsentrasi_program_studi";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";

type ContentOptions = {
   skala_nilai: SkalaNilai[];
   matakuliah: Matakuliah[];
   jenis_syarat_matkul_prasyarat: JenisSyaratMatkulPrasyarat[];
   konsentrasi_program_studi: KonsentrasiProgramStudi[];
};

export const FormMatkulPrasyarat = withForm({
   defaultValues: formDefaultValues("matakuliah-kurikulum"),
   props: {
      contentOptions: {} as ContentOptions,
   },
   render: function Render({ form, contentOptions }) {
      const { jenis_syarat_matkul_prasyarat } = contentOptions;

      const optionsJenisSyarat = useSelectOptions(jenis_syarat_matkul_prasyarat, "id", "nama");

      return (
         <FieldSet>
            <FieldLegend>Prasyarat Mata Kuliah</FieldLegend>
            <FieldGroup className="gap-3">
               <Table className="w-full border-collapse [&_th]:border [&_td]:border">
                  <TableHeader>
                     <TableRow className="h-8 font-medium text-gray-500 tracking-wider bg-muted/30 uppercase">
                        <TableHead className="w-15 text-center whitespace-normal wrap-break-words align-middle h-8"></TableHead>
                        <TableHead className="whitespace-normal wrap-break-words align-middle h-8">kode</TableHead>
                        <TableHead className="whitespace-normal wrap-break-words align-middle h-8">mata kuliah</TableHead>
                        <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">sks</TableHead>
                        <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">sem</TableHead>
                        <TableHead className="whitespace-normal wrap-break-words align-middle h-8">jenis syarat</TableHead>
                     </TableRow>
                  </TableHeader>
                  <TableBody>
                     <form.Field name="prasyarat" mode="array">
                        {(field) => {
                           const items = field.state.value;

                           return items.map((item, i) => {
                              return (
                                 <TableRow key={item.id}>
                                    <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
                                       <form.AppField name={`prasyarat[${i}].checked`}>
                                          {(subField) => {
                                             return (
                                                <div className="flex justify-center">
                                                   <subField.Checkbox
                                                      groupClassName="m-0 p-0"
                                                      checked={subField.state.value}
                                                      onCheckedChange={(value: boolean | undefined) =>
                                                         form.setFieldValue(`prasyarat[${i}].checked`, value === true)
                                                      }
                                                   />
                                                </div>
                                             );
                                          }}
                                       </form.AppField>
                                    </TableCell>
                                    <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
                                       {item.matakuliah.kode}
                                    </TableCell>
                                    <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
                                       {item.matakuliah.nama}
                                    </TableCell>
                                    <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                       {item.matakuliah.sks}
                                    </TableCell>
                                    <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                       {item.semester}
                                    </TableCell>
                                    <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words">
                                       <form.Subscribe
                                          selector={(state) =>
                                             (state.values as { prasyarat?: PrasyaratMatakuliahKurikulumFormValue[] }).prasyarat?.[i]
                                                ?.checked === true
                                          }
                                       >
                                          {(checked) => (
                                             <form.AppField
                                                name={`prasyarat[${i}].id_jenis_syarat_matkul_prasyarat`}
                                                validators={{
                                                   onChangeListenTo: [`prasyarat[${i}].checked`],
                                                   onChange: ({ value, fieldApi }) => {
                                                      if (!fieldApi.form.getFieldValue(`prasyarat[${i}].checked`)) {
                                                         return undefined;
                                                      } else {
                                                         return composeValidators(required, (val) => notInList(val, optionsJenisSyarat))(
                                                            String(value),
                                                         );
                                                      }
                                                   },
                                                }}
                                             >
                                                {(subField) => {
                                                   return (
                                                      <subField.Select
                                                         placeholder="Jenis Syarat"
                                                         options={optionsJenisSyarat}
                                                         className="h-8"
                                                         disabled={!checked}
                                                         error={getFieldError(subField)}
                                                      />
                                                   );
                                                }}
                                             </form.AppField>
                                          )}
                                       </form.Subscribe>
                                    </TableCell>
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
