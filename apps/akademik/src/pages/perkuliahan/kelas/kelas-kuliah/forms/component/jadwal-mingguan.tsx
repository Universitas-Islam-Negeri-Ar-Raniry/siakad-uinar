import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { daftarHari, defaultValues, filterJamKeluar, type FormOptions, type FormValues } from "../../utils";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { useStore } from "@tanstack/react-store";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";

export const JadwalMingguanForms = withForm({
   defaultValues: defaultValues as FormValues,
   props: {
      contentOptions: {} as FormOptions,
   },
   render: function Render({ form, contentOptions }) {
      const jamMulai = useStore(form.store, (state) => state.values.roster?.id_jam_mulai);
      const sksMatkul = useStore(form.store, (state) => {
         const idMatakuliah = state.values.id_matakuliah as unknown as { sks?: string } | undefined;
         return idMatakuliah?.sks ? Number(idMatakuliah.sks) : 0;
      });

      const optionsSlotWaktu = useSelectOptions(contentOptions.slot_waktu, "id", "waktu");
      const optionsJamKeluar = useSelectOptions(
         filterJamKeluar({
            jamMasuk: optionsSlotWaktu.find((e) => e.value === jamMulai)?.label ?? "",
            sks: sksMatkul,
            data: optionsSlotWaktu,
         }),
         "value",
         "label",
      );
      const optionsHari = useSelectOptions(daftarHari, "id", "nama");
      const optionsJenisPertemuan = useSelectOptions(contentOptions.jenis_pertemuan, "id", "nama");
      const optionsRuangKuliah = useSelectOptions(
         contentOptions?.ruang_kuliah?.map((item) => ({
            value: String(item.id),
            label: joinNullable(item.kode, item.nama, item.keterangan, `(${joinNullable(item.fakultas?.nama, item.program_studi?.nama)})`),
         })),
         "value",
         "label",
      );

      return (
         <FieldSet className="mt-4">
            <FieldLegend>Jadwal Mingguan</FieldLegend>
            <FieldGroup className="gap-3">
               <form.Subscribe selector={(state) => [state.values.jadwal?.id_metode_pembelajaran] as const}>
                  {([id_metode_pembelajaran]) => {
                     return (
                        <div className="row">
                           <form.AppField
                              name="roster.id_hari"
                              validators={{
                                 onChange: ({ value }) =>
                                    id_metode_pembelajaran !== "3"
                                       ? composeValidators(required, (val) => notInList(val, optionsHari))(String(value))
                                       : undefined,
                              }}
                           >
                              {(field) => (
                                 <field.Select
                                    col="1"
                                    label="Hari"
                                    error={getFieldError(field)}
                                    options={optionsHari}
                                    disabled={id_metode_pembelajaran === "3" ? true : false}
                                 />
                              )}
                           </form.AppField>
                           <form.AppField
                              name="roster.id_jam_mulai"
                              validators={{
                                 onChange: ({ value }) =>
                                    id_metode_pembelajaran !== "3"
                                       ? composeValidators(required, (val) => notInList(val, optionsSlotWaktu))(String(value))
                                       : undefined,
                              }}
                           >
                              {(field) => (
                                 <field.Select
                                    col="1"
                                    label="Jam Mulai"
                                    error={getFieldError(field)}
                                    options={optionsSlotWaktu}
                                    disabled={id_metode_pembelajaran === "3" ? true : false}
                                 />
                              )}
                           </form.AppField>
                           <form.AppField
                              name="roster.id_jam_selesai"
                              validators={{
                                 onChange: ({ value }) =>
                                    id_metode_pembelajaran !== "3"
                                       ? composeValidators(required, (val) => notInList(val, optionsJamKeluar))(String(value))
                                       : undefined,
                              }}
                           >
                              {(field) => (
                                 <field.Select
                                    col="1"
                                    label="Jam Selesai"
                                    error={getFieldError(field)}
                                    options={optionsJamKeluar}
                                    disabled={id_metode_pembelajaran === "3" ? true : false}
                                 />
                              )}
                           </form.AppField>
                           <form.AppField
                              name="roster.id_jenis_pertemuan"
                              validators={{
                                 onChange: ({ value }) =>
                                    id_metode_pembelajaran !== "3"
                                       ? composeValidators(required, (val) => notInList(val, optionsJenisPertemuan))(String(value))
                                       : undefined,
                              }}
                           >
                              {(field) => (
                                 <field.Select
                                    col="2"
                                    label="Jenis Pertemuan"
                                    error={getFieldError(field)}
                                    options={optionsJenisPertemuan}
                                    disabled={id_metode_pembelajaran === "3" ? true : false}
                                 />
                              )}
                           </form.AppField>
                           <form.AppField
                              name="roster.id_ruang_kuliah"
                              validators={{
                                 onChange: ({ value }) =>
                                    id_metode_pembelajaran !== "3" ? composeValidators(required)(String(value?.value ?? "")) : undefined,
                              }}
                           >
                              {(field) => (
                                 <field.Combobox
                                    col="7"
                                    label="Ruangan"
                                    error={getFieldError(field)}
                                    options={optionsRuangKuliah}
                                    disabled={id_metode_pembelajaran === "3" ? true : false}
                                 />
                              )}
                           </form.AppField>
                        </div>
                     );
                  }}
               </form.Subscribe>
            </FieldGroup>
         </FieldSet>
      );
   },
});
