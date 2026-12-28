import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { initDefaultValue } from "../utils";
import { useDeferredValue, useState } from "react";
import { useCariPegawai } from "@/lib/simpeg";
import { useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";

export const DosenPenanggungJawabForms = withForm({
   defaultValues: initDefaultValue,
   props: {},
   render: function Render({ form }) {
      const [cariKoordinator, setCariKoordinator] = useState<string>("");

      const deferredCariKoordinator = useDeferredValue(cariKoordinator);
      const koordinatorQuery = deferredCariKoordinator.length >= 3 ? deferredCariKoordinator : undefined;

      const { data: daftarKoordinator } = useCariPegawai(koordinatorQuery);

      const optionsKoordinator = useSelectOptions(daftarKoordinator, "id", "id.nama");

      return (
         <FieldSet className="mt-4">
            <FieldLegend>Dosen Penanggung Jawab</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="koordinator_matakuliah"
                  >
                     {(field) => (
                        <field.Combobox
                           col="4"
                           label="Koordinator Mata Kuliah"
                           onSearch={setCariKoordinator}
                           options={optionsKoordinator}
                           error={getFieldError(field)}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="pengembang_rps"
                  >
                     {(field) => (
                        <field.Combobox
                           col="8"
                           label="Pengembang RPS"
                           onSearch={setCariKoordinator}
                           options={optionsKoordinator}
                           error={getFieldError(field)}
                           multiple={true}
                        />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
