import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, maxLength, notInList, required } from "@/hooks/validation-schema";
import { defaultValues, exactDigits, rangeDigits, type OptionItem } from "../../utils";

export const AlamatForms = withForm({
   defaultValues,
   props: {
      optionsWilayah: [] as OptionItem[],
      isLoadingWilayah: false as boolean,
      onSearchWilayah: (() => undefined) as (value: string) => void,
      optionsJenisTinggal: [] as OptionItem[],
      optionsAlatTransportasi: [] as OptionItem[],
   },
   render: function Render({ form, optionsWilayah, isLoadingWilayah, onSearchWilayah, optionsJenisTinggal, optionsAlatTransportasi }) {
      return (
         <FieldSet>
            <FieldLegend>Alamat Tinggal</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="jalan"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => maxLength(val, 100))(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Jalan" col="6" required error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="dusun"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => maxLength(val, 60))(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Dusun / Lingkungan" col="4" required error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="rt" validators={{ onChange: ({ value }) => rangeDigits(1, 2)(String(value).trim()) }}>
                     {(field) => <field.Input label="RT" col="1" maxLength={2} error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="rw" validators={{ onChange: ({ value }) => rangeDigits(1, 2)(String(value).trim()) }}>
                     {(field) => <field.Input label="RW" col="1" maxLength={2} error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="kelurahan"
                     validators={{
                        onChange: ({ value }) => maxLength(String(value), 60),
                     }}
                  >
                     {(field) => <field.Input label="Kelurahan / Desa" col="4" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="id_wilayah"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsWilayah))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           label="Kecamatan"
                           col="6"
                           required
                           placeholder="Ketik minimal 3 huruf nama kecamatan"
                           error={getFieldError(field)}
                           isLoading={isLoadingWilayah}
                           options={optionsWilayah}
                           onSearch={onSearchWilayah}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="kode_pos"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, exactDigits(5))(String(value).trim()),
                     }}
                  >
                     {(field) => <field.Input label="Kode Pos" col="2" required maxLength={5} error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="id_jenis_tinggal"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisTinggal))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox label="Jenis Tinggal" col="4" required options={optionsJenisTinggal} error={getFieldError(field)} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="id_alat_transportasi"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) => notInList(val, optionsAlatTransportasi))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           label="Alat Transportasi"
                           col="4"
                           required
                           options={optionsAlatTransportasi}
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
