import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { jenis_pertanyaan_pmb } from "@/lib/types/jenis_pertanyaan_pmb";
import { defaultValues, optionsJenisPertanyaan, optionsWajib } from "../utils";

/** Poin boleh kosong; jika diisi tidak boleh negatif. */
const minPoin = (value: string) => (value.trim() !== "" && Number(value) < 0 ? "Poin tidak boleh negatif" : undefined);

export const DefaultForms = withForm({
   defaultValues,
   props: {
      autoFocus: false as boolean,
   },
   render: function Render({ form, autoFocus }) {
      return (
         <>
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Pertanyaan</FieldLegend>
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
                              label="Kode"
                              col="3"
                              required
                              autoFocus={autoFocus}
                              placeholder="Contoh: KSN-01"
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="jenis_pertanyaan"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) => notInList(val, optionsJenisPertanyaan))(String(value)),
                        }}
                        listeners={{
                           onChange: ({ value }) => {
                              // Poin jawaban hanya berlaku untuk pertanyaan terbuka; nilai lama dikosongkan agar tidak ikut tersimpan.
                              if (value !== jenis_pertanyaan_pmb.pertanyaan_terbuka) {
                                 form.setFieldValue("poin_jawaban", "");
                              }
                           },
                        }}
                     >
                        {(field) => (
                           <field.RadioGroup
                              label="Jenis Pertanyaan"
                              col="8"
                              required
                              error={getFieldError(field)}
                              options={optionsJenisPertanyaan}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="wajib"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsWajib))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.RadioGroup label="Wajib Dijawab" col="4" required error={getFieldError(field)} options={optionsWajib} />
                        )}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="pertanyaan"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.TextArea label="Pertanyaan" col="12" required error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
            <FieldSet className="mt-4">
               <div className="space-y-1">
                  <FieldLegend>Penilaian</FieldLegend>
                  <FieldDescription>Kosongkan jika pertanyaan tidak diberi poin.</FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="poin_pertanyaan"
                        validators={{
                           onChange: ({ value }) => composeValidators(minPoin)(String(value)),
                        }}
                     >
                        {(field) => <field.Input type="number" label="Poin Pertanyaan" col="3" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.Subscribe selector={(state) => state.values.jenis_pertanyaan}>
                        {(jenisPertanyaan) => {
                           const isPoinJawabanDisabled = jenisPertanyaan !== jenis_pertanyaan_pmb.pertanyaan_terbuka;

                           return (
                              <form.AppField
                                 name="poin_jawaban"
                                 validators={{
                                    onChange: ({ value }) => composeValidators(minPoin)(String(value)),
                                 }}
                              >
                                 {(field) => (
                                    <field.Input
                                       type="number"
                                       label="Poin Jawaban"
                                       col="3"
                                       disabled={isPoinJawabanDisabled}
                                       tooltip={isPoinJawabanDisabled ? "Hanya untuk jenis Pertanyaan Terbuka" : undefined}
                                       error={getFieldError(field)}
                                    />
                                 )}
                              </form.AppField>
                           );
                        }}
                     </form.Subscribe>
                  </div>
               </FieldGroup>
            </FieldSet>
         </>
      );
   },
});
