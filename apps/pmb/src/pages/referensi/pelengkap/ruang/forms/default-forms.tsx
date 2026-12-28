import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { defaultValues, type Option, type ProgramStudiOption } from "../utils";

const minKapasitas = (value: string) => (Number(value) < 1 ? "Kapasitas minimal 1" : undefined);

export const DefaultForms = withForm({
   defaultValues,
   props: {
      autoFocus: false as boolean,
      optionsFakultas: [] as Option[],
      optionsProgramStudi: [] as ProgramStudiOption[],
   },
   render: function Render({ form, autoFocus, optionsFakultas, optionsProgramStudi }) {
      return (
         <>
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Identitas Ruang</FieldLegend>
                  <FieldDescription>Kolom bertanda * wajib diisi.</FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="kode"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Input
                              label="Kode Ruang"
                              col="3"
                              required
                              autoFocus={autoFocus}
                              placeholder="Contoh: FST-201"
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField name="nama">
                        {(field) => <field.Input label="Nama Ruang" col="6" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="kapasitas"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, minKapasitas)(String(value)),
                        }}
                     >
                        {(field) => <field.Input type="number" label="Kapasitas" col="3" required error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
            <FieldSet className="mt-4">
               <div className="space-y-1">
                  <FieldLegend>Penggunaan</FieldLegend>
                  <FieldDescription>Kosongkan jika ruang dipakai bersama lintas fakultas.</FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="id_fakultas"
                        validators={{
                           onChange: ({ value }) => composeValidators((val) => notInList(val, optionsFakultas))(String(value)),
                        }}
                        listeners={{
                           onChange: ({ value }) => {
                              const idProgramStudi = form.getFieldValue("id_program_studi");
                              const prodi = optionsProgramStudi.find((item) => item.value === idProgramStudi);

                              // Program studi dikosongkan jika tidak berada di bawah fakultas yang baru dipilih.
                              if (prodi && value && prodi.id_fakultas !== value) {
                                 form.setFieldValue("id_program_studi", "");
                              }
                           },
                        }}
                     >
                        {(field) => <field.Combobox label="Fakultas" col="6" error={getFieldError(field)} options={optionsFakultas} />}
                     </form.AppField>
                     <form.Subscribe selector={(state) => state.values.id_fakultas}>
                        {(idFakultas) => {
                           const options = idFakultas
                              ? optionsProgramStudi.filter((item) => item.id_fakultas === idFakultas)
                              : optionsProgramStudi;

                           return (
                              <form.AppField
                                 name="id_program_studi"
                                 validators={{
                                    onChange: ({ value }) => composeValidators((val) => notInList(val, optionsProgramStudi))(String(value)),
                                 }}
                              >
                                 {(field) => (
                                    <field.Combobox label="Program Studi" col="6" error={getFieldError(field)} options={options} />
                                 )}
                              </form.AppField>
                           );
                        }}
                     </form.Subscribe>
                  </div>
                  <div className="row">
                     <form.AppField name="keterangan">
                        {(field) => <field.TextArea label="Keterangan" col="12" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </>
      );
   },
});
