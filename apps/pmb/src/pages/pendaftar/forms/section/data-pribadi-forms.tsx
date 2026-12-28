import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, maxLength, notInList, required } from "@/hooks/validation-schema";
import { defaultValues, notAfterToday, optionsGolonganDarah, optionsJenisKelamin, type OptionItem } from "../../utils";

export const DataPribadiForms = withForm({
   defaultValues,
   props: {
      autoFocus: false as boolean,
      optionsAgama: [] as OptionItem[],
   },
   render: function Render({ form, autoFocus, optionsAgama }) {
      return (
         <FieldSet>
            <div className="space-y-1">
               <FieldLegend>Data Pribadi</FieldLegend>
               <FieldDescription>Kolom bertanda * wajib diisi.</FieldDescription>
            </div>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="nama_mahasiswa"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => maxLength(val, 100))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Input
                           label="Nama Lengkap"
                           col="6"
                           required
                           autoFocus={autoFocus}
                           placeholder="Sesuai ijazah"
                           error={getFieldError(field)}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="jenis_kelamin"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisKelamin))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.RadioGroup
                           label="Jenis Kelamin"
                           col="3"
                           required
                           options={optionsJenisKelamin}
                           error={getFieldError(field)}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="id_agama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsAgama))(String(value)),
                     }}
                  >
                     {(field) => <field.Combobox label="Agama" col="3" required options={optionsAgama} error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="tempat_lahir"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => maxLength(val, 32))(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Tempat Lahir" col="4" required error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_lahir"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, notAfterToday)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker label="Tanggal Lahir" col="3" required error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="golongan_darah"
                     validators={{
                        onChange: ({ value }) => notInList(String(value), optionsGolonganDarah),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           label="Golongan Darah"
                           col="2"
                           placeholder="Pilih"
                           options={optionsGolonganDarah}
                           error={getFieldError(field)}
                        />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
