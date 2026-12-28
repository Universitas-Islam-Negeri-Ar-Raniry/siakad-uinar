import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useSelectOptions } from "@/lib/utils";
import { useStore } from "@tanstack/react-form";
import { useMemo } from "react";
import { defaultValues, type ContentOptions } from "../../utils";

const InstansiTujuan = withForm({
   defaultValues,
   props: {
      contentOptions: {} as ContentOptions | undefined,
   },
   render: function Render({ form, contentOptions }) {
      const idInstansi = useStore(form.store, (state) => state.values.id_instansi);

      const optionsInstansi = useSelectOptions(contentOptions?.instansi ?? [], "id", "nama");

      const posisiPekerjaan = useMemo(
         () =>
            (contentOptions?.instansi?.find((item) => String(item.id) === idInstansi)?.posisi_pekerjaan_mitra ?? []).map((item) => ({
               id: item.id,
               nama: item.posisi_pekerjaan?.nama,
            })),
         [contentOptions?.instansi, idInstansi],
      );
      const optionsPosisiPekerjaan = useSelectOptions(posisiPekerjaan, "id", "nama");

      return (
         <FieldSet className="mt-4">
            <FieldLegend>Instansi Tujuan</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_instansi"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsInstansi))(String(value)),
                     }}
                     listeners={{
                        // Posisi pekerjaan bergantung pada instansi, sehingga dikosongkan saat instansi berganti.
                        onChange: () => form.setFieldValue("id_posisi_pekerjaan_mitra", ""),
                     }}
                  >
                     {(field) => <field.Combobox label="Instansi" col="6" error={getFieldError(field)} options={optionsInstansi} required />}
                  </form.AppField>
                  <form.AppField
                     name="id_posisi_pekerjaan_mitra"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) => notInList(val, optionsPosisiPekerjaan))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           label="Posisi Pekerjaan"
                           col="6"
                           error={getFieldError(field)}
                           options={optionsPosisiPekerjaan}
                           disabled={!idInstansi}
                           required
                        />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});

export default InstansiTujuan;
