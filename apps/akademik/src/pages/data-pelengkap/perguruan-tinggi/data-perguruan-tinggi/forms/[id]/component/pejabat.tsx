import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defaultValues } from "../../../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { useCariPegawai, type PegawaiResponse } from "@/lib/simpeg";
import { useMemo, useState } from "react";
import { useStore } from "@tanstack/react-form";
import { useDeferredQuery } from "@/hooks/use-deferred-query";
import { useSelectOptions } from "@/lib/utils";

/**
 * Gabungkan hasil pencarian pegawai dengan pejabat yang sudah tersimpan di form,
 * agar combobox tetap menampilkan nama (bukan NIP) sebelum user melakukan pencarian.
 */
const useMergeTersimpan = (daftar: PegawaiResponse[] | undefined, nip?: string | null, nama?: string | null) =>
   useMemo(() => {
      const hasil = daftar ?? [];
      if (!nip || hasil.some((p) => p.id === nip)) return hasil;
      return [{ id: nip, nama: nama ?? "" }, ...hasil];
   }, [daftar, nip, nama]);

export const Pejabat = withForm({
   defaultValues,
   render: function Render({ form }) {
      const [rektor, setRektor] = useState<string>("");
      const [warek_1, setWarek_1] = useState<string>("");
      const [warek_2, setWarek_2] = useState<string>("");
      const [warek_3, setWarek_3] = useState<string>("");
      const [warek_4, setWarek_4] = useState<string>("");

      const { data: daftarRektor } = useCariPegawai(useDeferredQuery(rektor));
      const { data: daftarWarek1 } = useCariPegawai(useDeferredQuery(warek_1));
      const { data: daftarWarek2 } = useCariPegawai(useDeferredQuery(warek_2));
      const { data: daftarWarek3 } = useCariPegawai(useDeferredQuery(warek_3));
      const { data: daftarWarek4 } = useCariPegawai(useDeferredQuery(warek_4));

      const values = useStore(form.store, (state) => state.values);

      const optionsRektor = useSelectOptions(useMergeTersimpan(daftarRektor, values.nip_rektor, values.nama_rektor), "id", "id.nama");
      const optionsWarek1 = useSelectOptions(useMergeTersimpan(daftarWarek1, values.nip_warek_1, values.nama_warek_1), "id", "id.nama");
      const optionsWarek2 = useSelectOptions(useMergeTersimpan(daftarWarek2, values.nip_warek_2, values.nama_warek_2), "id", "id.nama");
      const optionsWarek3 = useSelectOptions(useMergeTersimpan(daftarWarek3, values.nip_warek_3, values.nama_warek_3), "id", "id.nama");
      const optionsWarek4 = useSelectOptions(useMergeTersimpan(daftarWarek4, values.nip_warek_4, values.nama_warek_4), "id", "id.nama");

      return (
         <FieldSet className="mt-4">
            <FieldLegend>Pejabat</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="nip_rektor"
                     validators={{
                        onChange: ({ value, fieldApi }) => {
                           if (value) {
                              const rowOptions = optionsRektor.find((e) => e.value === value);

                              fieldApi.form.setFieldValue("nama_rektor", String(rowOptions?.nama));
                           }
                        },
                     }}
                  >
                     {(field) => (
                        <field.Combobox col="4" label="Rektor" error={getFieldError(field)} options={optionsRektor} onSearch={setRektor} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="nip_warek_1"
                     validators={{
                        onChange: ({ value, fieldApi }) => {
                           if (value) {
                              const rowOptions = optionsWarek1.find((e) => e.value === value);

                              fieldApi.form.setFieldValue("nama_warek_1", String(rowOptions?.nama));
                           }
                        },
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           col="4"
                           label="Wakil Rektor 1"
                           error={getFieldError(field)}
                           options={optionsWarek1}
                           onSearch={setWarek_1}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="nip_warek_2"
                     validators={{
                        onChange: ({ value, fieldApi }) => {
                           if (value) {
                              const rowOptions = optionsWarek2.find((e) => e.value === value);

                              fieldApi.form.setFieldValue("nama_warek_2", String(rowOptions?.nama));
                           }
                        },
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           col="4"
                           label="Wakil Rektor 2"
                           error={getFieldError(field)}
                           options={optionsWarek2}
                           onSearch={setWarek_2}
                        />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="nip_warek_3"
                     validators={{
                        onChange: ({ value, fieldApi }) => {
                           if (value) {
                              const rowOptions = optionsWarek3.find((e) => e.value === value);

                              fieldApi.form.setFieldValue("nama_warek_3", String(rowOptions?.nama));
                           }
                        },
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           col="4"
                           label="Wakil Rektor 3"
                           error={getFieldError(field)}
                           options={optionsWarek3}
                           onSearch={setWarek_3}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="nip_warek_4"
                     validators={{
                        onChange: ({ value, fieldApi }) => {
                           if (value) {
                              const rowOptions = optionsWarek4.find((e) => e.value === value);

                              fieldApi.form.setFieldValue("nama_warek_4", String(rowOptions?.nama));
                           }
                        },
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           col="4"
                           label="Wakil Rektor 4"
                           error={getFieldError(field)}
                           options={optionsWarek4}
                           onSearch={setWarek_4}
                        />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
