import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, maxLength, notInList, required, validEmail } from "@/hooks/validation-schema";
import { defaultValues, optionsAkreditasi } from "../utils";

type Option = { value: string; label: string };

export const DefaultForms = withForm({
   defaultValues,
   props: {
      autoFocus: false as boolean,
      optionsJenisSekolah: [] as Option[],
      optionsKecamatan: [] as Option[],
      isLoadingKecamatan: false as boolean,
      onSearchKecamatan: (() => undefined) as (value: string) => void,
   },
   render: function Render({ form, autoFocus, optionsJenisSekolah, optionsKecamatan, isLoadingKecamatan, onSearchKecamatan }) {
      return (
         <>
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Identitas Sekolah</FieldLegend>
                  <FieldDescription>Kolom bertanda * wajib diisi.</FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="npsn"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Input
                              label="NPSN"
                              col="3"
                              required
                              autoFocus={autoFocus}
                              placeholder="Contoh: 10100001"
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="nama"
                        validators={{
                           onChange: ({ value }) => composeValidators(required)(String(value)),
                        }}
                     >
                        {(field) => <field.Input label="Nama Sekolah" col="6" required error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="id_jenis_sekolah"
                        validators={{
                           onChange: ({ value }) => composeValidators((val) => notInList(val, optionsJenisSekolah))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Combobox label="Jenis Sekolah" col="3" error={getFieldError(field)} options={optionsJenisSekolah} />
                        )}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="akreditasi"
                        validators={{
                           onChange: ({ value }) => composeValidators((val) => notInList(val, optionsAkreditasi))(String(value)),
                        }}
                     >
                        {(field) => <field.Select label="Akreditasi" col="3" error={getFieldError(field)} options={optionsAkreditasi} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
            <FieldSet className="mt-4">
               <FieldLegend>Alamat</FieldLegend>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField name="alamat">
                        {(field) => <field.Input label="Alamat" col="6" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="rt"
                        validators={{
                           onChange: ({ value }) => composeValidators((val) => maxLength(val, 2))(String(value)),
                        }}
                     >
                        {(field) => <field.Input label="RT" col="2" maxLength={2} error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="rw"
                        validators={{
                           onChange: ({ value }) => composeValidators((val) => maxLength(val, 2))(String(value)),
                        }}
                     >
                        {(field) => <field.Input label="RW" col="2" maxLength={2} error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="kode_pos"
                        validators={{
                           onChange: ({ value }) => composeValidators((val) => maxLength(val, 5))(String(value)),
                        }}
                     >
                        {(field) => <field.Input type="number" label="Kode Pos" col="2" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField
                        name="id_kecamatan"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsKecamatan))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Kecamatan"
                              col="12"
                              required
                              placeholder="Ketik minimal 3 huruf nama kecamatan"
                              error={getFieldError(field)}
                              isLoading={isLoadingKecamatan}
                              options={optionsKecamatan}
                              onSearch={onSearchKecamatan}
                           />
                        )}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
            <FieldSet className="mt-4">
               <FieldLegend>Kontak</FieldLegend>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField name="telepon">
                        {(field) => <field.Input label="Telepon" col="4" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="email"
                        validators={{
                           onChange: ({ value }) => composeValidators(validEmail)(String(value)),
                        }}
                     >
                        {(field) => <field.Input type="email" label="Email" col="4" error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField name="website">
                        {(field) => <field.Input label="Website" col="4" placeholder="https://" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </>
      );
   },
});
