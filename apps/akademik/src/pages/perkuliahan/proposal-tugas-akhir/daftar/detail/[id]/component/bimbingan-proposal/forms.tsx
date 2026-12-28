import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { appFormValues } from "../../../../utils";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import type { ProposalTugasAkhir } from "@/lib/types/proposal_tugas_akhir";
import { getFieldError } from "@/hooks/get-field-error";
import { useState } from "react";
import { useDeferredQuery } from "@/hooks/use-deferred-query";
import { useCariPegawai } from "@/lib/simpeg";
import { useSelectOptions } from "@/lib/utils";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";

export const FormsBimbinganProposal = withForm({
   defaultValues: appFormValues(),
   props: {
      content: {} as ProposalTugasAkhir,
   },
   render: function Render({ form, content }) {
      const [cariDosen, setCariDosen] = useState<string>("");

      const { data: daftarDosen } = useCariPegawai(useDeferredQuery(cariDosen));

      const optionsDosen = useSelectOptions(daftarDosen, "id", "id.nama");

      return (
         <form.AppField mode="array" name="pembimbing_proposal">
            {(field) => {
               const values = field.state?.value;

               return (
                  <FieldSet>
                     <FieldGroup className="gap-3">
                        <Table className="border-0 [&_tr]:border-0 [&_tr]:hover:bg-transparent">
                           <TableBody className="m-0 p-0">
                              {values.map((item, index) => {
                                 return (
                                    <TableRow key={index}>
                                       <TableCell className="w-4">Pembimbing {item.pembiming_ke}</TableCell>
                                       <TableCell>
                                          <form.AppField
                                             name={`pembimbing_proposal[${index}].nip_dosen`}
                                             validators={{
                                                onChange: ({ value }) => {
                                                   const detailOptions = optionsDosen.find((e) => e.value === value);
                                                   if (detailOptions) {
                                                      form.setFieldValue(
                                                         `pembimbing_proposal[${index}].nama_dosen`,
                                                         detailOptions.label?.split(" - ")?.[1],
                                                      );
                                                   }

                                                   return composeValidators(required, (val) => notInList(val, optionsDosen))(String(value));
                                                },
                                             }}
                                          >
                                             {(subField) => (
                                                <subField.Combobox
                                                   placeholder="Dosen Pembimbing"
                                                   error={getFieldError(field)}
                                                   onSearch={setCariDosen}
                                                   options={optionsDosen}
                                                />
                                             )}
                                          </form.AppField>
                                       </TableCell>
                                    </TableRow>
                                 );
                              })}
                              <TableRow>
                                 <TableCell colSpan={2}>
                                    <Button
                                       variant="outline"
                                       onClick={() =>
                                          field.pushValue({
                                             id_proposal_tugas_akhir: String(content.id),
                                             nip_dosen: "",
                                             nama_dosen: "",
                                             pembiming_ke: String(values.length + 1),
                                             create_at: "",
                                             update_at: "",
                                             user_modified: "",
                                          })
                                       }
                                    >
                                       <Plus /> Tambah
                                    </Button>
                                 </TableCell>
                              </TableRow>
                           </TableBody>
                        </Table>
                     </FieldGroup>
                  </FieldSet>
               );
            }}
         </form.AppField>
      );
   },
});
