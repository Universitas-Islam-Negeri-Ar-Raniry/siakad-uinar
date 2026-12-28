import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defaultValues, type FormOptions, type FormValues } from "../../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { resetFields, useSelectOptions } from "@/lib/utils";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useDeferredValue, useState } from "react";
import { useCariPegawai } from "@/lib/simpeg";
import DialogPengajaranDosen from "./dialog-pengajaran-dosen";

export const JadwalForms = withForm({
   defaultValues: defaultValues as FormValues,
   props: {
      contentOptions: {} as FormOptions,
   },
   render: function Render({ form, contentOptions }) {
      const [cariPengajar, setCariPengajar] = useState<string>("");

      const deferredCariPengajar = useDeferredValue(cariPengajar);
      const pengajarQuery = deferredCariPengajar.length >= 3 ? deferredCariPengajar : undefined;

      const { data: daftarPengajar } = useCariPegawai(pengajarQuery);

      const optionsPengajar = useSelectOptions(daftarPengajar, "id", "id.nama");

      const optionsMetodePembelajaran = useSelectOptions(contentOptions.metode_pembelajaran, "id", "nama");

      return (
         <FieldSet>
            <FieldLegend>Dosen Pengajar</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="jadwal.id_metode_pembelajaran"
                     validators={{
                        onChange: ({ value, fieldApi }) => {
                           if (value !== "1") {
                              resetFields(fieldApi.form, ["jadwal.nip_dosen_pengajar"]);
                           }

                           if (value === "3") {
                              resetFields(fieldApi.form, [
                                 "roster.id_hari",
                                 "roster.id_jam_mulai",
                                 "roster.id_jam_selesai",
                                 "roster.id_jenis_pertemuan",
                                 "roster.id_ruang_kuliah",
                              ]);
                           }

                           return composeValidators(required, (val) => notInList(val, optionsMetodePembelajaran))(String(value));
                        },
                     }}
                  >
                     {(field) => (
                        <field.Select label="Metode Pengajaran" col="2" error={getFieldError(field)} options={optionsMetodePembelajaran} />
                     )}
                  </form.AppField>
                  <form.Subscribe selector={(state) => [state.values.jadwal?.id_metode_pembelajaran] as const}>
                     {([id_metode_pembelajaran]) => {
                        return (
                           <form.AppField
                              name="jadwal.nip_dosen_pengajar"
                              validators={{
                                 onChange: ({ value }) => {
                                    if (id_metode_pembelajaran === "1") return composeValidators(required)(value?.value ?? "");
                                 },
                              }}
                           >
                              {(field) => (
                                 <>
                                    <field.Combobox
                                       label="Dosen Pengajar"
                                       col="8"
                                       error={getFieldError(field)}
                                       options={optionsPengajar}
                                       disabled={id_metode_pembelajaran === "1" ? false : true}
                                       onSearch={setCariPengajar}
                                    />
                                    {(() => {
                                       const dosen = form.getFieldValue("jadwal.nip_dosen_pengajar") as
                                          | { value: string; label: string }
                                          | undefined;

                                       const id_periode = form.getFieldValue("id_periode") as string;

                                       return dosen?.value && id_periode ? (
                                          <DialogPengajaranDosen dosen={dosen} id_periode={id_periode} />
                                       ) : null;
                                    })()}
                                 </>
                              )}
                           </form.AppField>
                        );
                     }}
                  </form.Subscribe>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
