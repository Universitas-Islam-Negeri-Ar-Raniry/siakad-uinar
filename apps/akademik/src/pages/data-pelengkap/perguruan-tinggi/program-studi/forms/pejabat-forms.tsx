import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { useCariPegawai } from "@/lib/simpeg";
import { useSelectOptions } from "@/lib/utils";
import { useDeferredValue, useState } from "react";

export const PejabatForms = withForm({
   props: {},
   render: function Render({ form }) {
      const [cariKetua, setCariKetua] = useState<string>("");
      const [cariSekretaris, setCariSekretaris] = useState<string>("");

      const deferredCariKetua = useDeferredValue(cariKetua);
      const ketuaQuery = deferredCariKetua.length >= 3 ? deferredCariKetua : undefined;

      const deferredCariSekretaris = useDeferredValue(cariSekretaris);
      const sekretarisQuery = deferredCariSekretaris.length >= 3 ? deferredCariSekretaris : undefined;

      const { data: daftarKetua } = useCariPegawai(ketuaQuery);
      const { data: daftarSekretaris } = useCariPegawai(sekretarisQuery);

      const optionsKetua = useSelectOptions(daftarKetua, "id", "id.nama");
      const optionsSekretaris = useSelectOptions(daftarSekretaris, "id", "id.nama");

      return (
         <FieldSet className="mt-4">
            <FieldLegend>Pejabat Program Studi</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="pejabat_program_studi.ketua">
                     {(field) => (
                        <field.Combobox
                           col="6"
                           label="Ketua Program Studi"
                           error={getFieldError(field)}
                           onSearch={setCariKetua}
                           options={optionsKetua}
                        />
                     )}
                  </form.AppField>
                  <form.AppField name="pejabat_program_studi.sekretaris">
                     {(field) => (
                        <field.Combobox
                           col="6"
                           label="Sekretaris Program Studi"
                           error={getFieldError(field)}
                           onSearch={setCariSekretaris}
                           options={optionsSekretaris}
                        />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
