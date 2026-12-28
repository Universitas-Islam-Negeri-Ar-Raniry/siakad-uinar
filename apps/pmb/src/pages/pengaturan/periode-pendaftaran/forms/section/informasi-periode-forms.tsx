import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { defaultValues, optionsProsesSeleksi, optionsStatus } from "../../utils";

type Option = { value: string; label: string };

export const InformasiPeriodeForms = withForm({
   defaultValues,
   props: {
      optionsPeriode: [] as Option[],
      optionsGelombang: [] as Option[],
      optionsJalurPendaftaran: [] as Option[],
      optionsSistemKuliah: [] as Option[],
      optionsTingkatPend: [] as Option[],
   },
   render: function Render({ form, optionsPeriode, optionsGelombang, optionsJalurPendaftaran, optionsSistemKuliah, optionsTingkatPend }) {
      return (
         <FieldSet>
            <div className="space-y-1">
               <FieldLegend>Informasi Periode</FieldLegend>
               <FieldDescription>Kolom bertanda * wajib diisi.</FieldDescription>
            </div>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_periode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPeriode))(String(value)),
                     }}
                  >
                     {(field) => <field.Combobox label="Periode" col="2" required options={optionsPeriode} error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="id_gelombang"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsGelombang))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox label="Gelombang" col="2" required options={optionsGelombang} error={getFieldError(field)} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="id_jalur_pendaftaran"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) => notInList(val, optionsJalurPendaftaran))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           label="Jalur Pendaftaran"
                           col="4"
                           required
                           options={optionsJalurPendaftaran}
                           error={getFieldError(field)}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="id_tingkat_pend"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsTingkatPend))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           label="Tingkat Pendidikan"
                           col="2"
                           required
                           options={optionsTingkatPend}
                           error={getFieldError(field)}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="id_sistem_kuliah"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsSistemKuliah))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox label="Sistem Kuliah" col="2" required options={optionsSistemKuliah} error={getFieldError(field)} />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="proses_seleksi"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsProsesSeleksi))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select label="Proses Seleksi" col="3" required options={optionsProsesSeleksi} error={getFieldError(field)} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="status"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsStatus))(String(value)),
                     }}
                  >
                     {(field) => <field.Select label="Status" col="2" required options={optionsStatus} error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
