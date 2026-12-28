import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { defaultValues, type OptionItem } from "../../utils";
import { JenisProgramField } from "./jenis-program-field";

/** Hanya pada form tambah: periode dan jenis program tidak bisa diubah setelah kode pendaftar terbit. */
export const PeriodeForms = withForm({
   defaultValues,
   props: {
      optionsPeriodeSiap: [] as OptionItem[],
      jenisProgramByPeriode: {} as Record<string, OptionItem[]>,
   },
   render: function Render({ form, optionsPeriodeSiap, jenisProgramByPeriode }) {
      return (
         <FieldSet>
            <div className="space-y-1">
               <FieldLegend>Periode dan Jenis Program</FieldLegend>
               <FieldDescription>
                  Kode pendaftar dan tanggal daftar dibuat otomatis saat disimpan. Periode dan jenis program tidak bisa diganti setelahnya.
                  Periode yang belum memiliki format kode pendaftar tidak ditampilkan.
               </FieldDescription>
            </div>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_periode_pendaftaran"
                     listeners={{
                        // Jenis program milik periode sebelumnya tidak berlaku lagi.
                        onChange: () => form.setFieldValue("id_jenis_program_periode_pendaftaran", ""),
                     }}
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPeriodeSiap))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox label="Periode" col="6" required options={optionsPeriodeSiap} error={getFieldError(field)} />
                     )}
                  </form.AppField>
                  <form.Subscribe selector={(state) => state.values.id_periode_pendaftaran}>
                     {(idPeriode) => <JenisProgramField form={form} optionsJenisProgram={jenisProgramByPeriode[idPeriode] ?? []} />}
                  </form.Subscribe>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
