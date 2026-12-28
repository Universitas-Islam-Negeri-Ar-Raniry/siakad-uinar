import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defaultValues } from "../utils";
import { useState } from "react";
import { useDeferredQuery } from "@/hooks/use-deferred-query";
import { useCariPegawai } from "@/lib/simpeg";
import { useSelectOptions } from "@/lib/utils";

export const PejabatForms = withForm({
   defaultValues: defaultValues,
   render: function Render({ form }) {
      const [cariDekan, setCariDekan] = useState<string>("");
      const [cariWakilDekan1, setCariWakilDekan1] = useState<string>("");
      const [cariWakilDekan2, setCariWakilDekan2] = useState<string>("");
      const [cariWakilDekan3, setCariWakilDekan3] = useState<string>("");
      const [cariWakilDekan4, setCariWakilDekan4] = useState<string>("");

      const { data: daftarDekan } = useCariPegawai(useDeferredQuery(cariDekan));
      const { data: daftarWakilDekan1 } = useCariPegawai(useDeferredQuery(cariWakilDekan1));
      const { data: daftarWakilDekan2 } = useCariPegawai(useDeferredQuery(cariWakilDekan2));
      const { data: daftarWakilDekan3 } = useCariPegawai(useDeferredQuery(cariWakilDekan3));
      const { data: daftarWakilDekan4 } = useCariPegawai(useDeferredQuery(cariWakilDekan4));

      const optionsDekan = useSelectOptions(daftarDekan, "id", "id.nama");
      const optionsWakilDekan1 = useSelectOptions(daftarWakilDekan1, "id", "id.nama");
      const optionsWakilDekan2 = useSelectOptions(daftarWakilDekan2, "id", "id.nama");
      const optionsWakilDekan3 = useSelectOptions(daftarWakilDekan3, "id", "id.nama");
      const optionsWakilDekan4 = useSelectOptions(daftarWakilDekan4, "id", "id.nama");

      return (
         <FieldSet className="mt-4">
            <FieldLegend>Pejabat Fakultas</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="pejabat.dekan">
                     {(field) => <field.Combobox col="6" label="Dekan" onSearch={setCariDekan} options={optionsDekan} />}
                  </form.AppField>
                  <form.AppField name="pejabat.wakil_dekan_1">
                     {(field) => (
                        <field.Combobox col="6" label="Wakil Dekan 1" onSearch={setCariWakilDekan1} options={optionsWakilDekan1} />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="pejabat.wakil_dekan_2">
                     {(field) => (
                        <field.Combobox col="6" label="Wakil Dekan 2" onSearch={setCariWakilDekan2} options={optionsWakilDekan2} />
                     )}
                  </form.AppField>
                  <form.AppField name="pejabat.wakil_dekan_3">
                     {(field) => (
                        <field.Combobox col="6" label="Wakil Dekan 3" onSearch={setCariWakilDekan3} options={optionsWakilDekan3} />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="pejabat.wakil_dekan_4">
                     {(field) => (
                        <field.Combobox col="6" label="Wakil Dekan 4" onSearch={setCariWakilDekan4} options={optionsWakilDekan4} />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
