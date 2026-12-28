import { withForm } from "@/hooks/form";
import { defaultValues } from "../../utils";
import { FieldGroup } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { penanggungJawabAktivitasFormDefaults } from "@/lib/types/penanggung_jawab_aktivitas";
import { useState } from "react";
import { useCariPegawai } from "@/lib/simpeg";
import { useDeferredQuery } from "@/hooks/use-deferred-query";
import { useSelectOptions } from "@/lib/utils";

export const PenanggungJawabForms = withForm({
   defaultValues,
   props: {
      selectedPenanggungJawab: [] as { value: string; label: string; nama: string }[],
   },
   render: function Render({ form, selectedPenanggungJawab }) {
      const [cariPegawai, setCariPegawai] = useState<string>("");
      const [prevSelected, setPrevSelected] = useState<{ value: string; label: string; nama: string }[]>([]);

      const { data: daftarPegawai = [] } = useCariPegawai(useDeferredQuery(cariPegawai));

      const optionsPenanggungJawab = [...selectedPenanggungJawab, ...useSelectOptions(daftarPegawai, "id", "id.nama")];

      return (
         <form.Field name="penanggung_jawab_aktivitas" mode="array">
            {(field) => {
               const values = field.state.value ?? [];

               return (
                  <FieldGroup className="gap-3">
                     {values?.map((_, idx) => {
                        return (
                           <div className="row" key={idx}>
                              <form.AppField name={`penanggung_jawab_aktivitas[${idx}].nip`}>
                                 {(subField) => (
                                    <subField.Combobox
                                       label={`Penanggung Jawab ${idx + 1}`}
                                       options={optionsPenanggungJawab}
                                       onSearch={setCariPegawai}
                                       onChange={(value) => {
                                          if (!value) {
                                             form.setFieldValue(`penanggung_jawab_aktivitas[${idx}].nama`, "");
                                             return;
                                          }

                                          const selectedRow = [...prevSelected, ...optionsPenanggungJawab].find(
                                             (pegawai) => pegawai.value === value,
                                          );
                                          if (selectedRow) {
                                             setPrevSelected([selectedRow]);
                                             form.setFieldValue(`penanggung_jawab_aktivitas[${idx}].nama`, selectedRow.nama);
                                          }
                                       }}
                                    />
                                 )}
                              </form.AppField>
                           </div>
                        );
                     })}
                     <div className="row">
                        <Button
                           variant="link"
                           onClick={() => {
                              return form.pushFieldValue("penanggung_jawab_aktivitas", penanggungJawabAktivitasFormDefaults);
                           }}
                        >
                           Tambah Penanggung Jawab
                        </Button>
                     </div>
                  </FieldGroup>
               );
            }}
         </form.Field>
      );
   },
});
