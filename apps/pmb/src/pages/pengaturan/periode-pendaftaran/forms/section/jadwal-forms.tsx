import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";
import { defaultValues } from "../../utils";

/** Tanggal `YYYY-MM-DD` aman dibandingkan sebagai string. */
const notBefore = (value: string, start: string, message: string) => (value && start && value < start ? message : undefined);

export const JadwalForms = withForm({
   defaultValues,
   props: {},
   render: function Render({ form }) {
      return (
         <FieldSet>
            <div className="space-y-1">
               <FieldLegend>Jadwal</FieldLegend>
               <FieldDescription>Tanggal berakhir tidak boleh lebih awal dari tanggal mulainya.</FieldDescription>
            </div>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="tanggal_mulai"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker label="Tanggal Mulai Pendaftaran" col="2" required error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_berakhir"
                     validators={{
                        onChangeListenTo: ["tanggal_mulai"],
                        onChange: ({ value, fieldApi }) =>
                           composeValidators(required)(String(value)) ??
                           notBefore(
                              String(value),
                              String(fieldApi.form.getFieldValue("tanggal_mulai")),
                              "Tanggal berakhir tidak boleh sebelum tanggal mulai.",
                           ),
                     }}
                  >
                     {(field) => <field.DatePicker label="Tanggal Berakhir Pendaftaran" col="2" required error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_akhir_finalisasi"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker label="Tanggal Akhir Finalisasi" col="2" required error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_awal_daftar_ulang"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker label="Tanggal Awal Daftar Ulang" col="2" required error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_akhir_daftar_ulang"
                     validators={{
                        onChangeListenTo: ["tanggal_awal_daftar_ulang"],
                        onChange: ({ value, fieldApi }) =>
                           composeValidators(required)(String(value)) ??
                           notBefore(
                              String(value),
                              String(fieldApi.form.getFieldValue("tanggal_awal_daftar_ulang")),
                              "Tanggal akhir daftar ulang tidak boleh sebelum tanggal awal daftar ulang.",
                           ),
                     }}
                  >
                     {(field) => <field.DatePicker label="Tanggal Akhir Daftar Ulang" col="2" required error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_akhir_perbaikan_berkas"
                     validators={{
                        onChangeListenTo: ["tanggal_akhir_finalisasi"],
                        onChange: ({ value, fieldApi }) =>
                           notBefore(
                              String(value ?? ""),
                              String(fieldApi.form.getFieldValue("tanggal_akhir_finalisasi")),
                              "Batas perbaikan berkas tidak boleh sebelum tanggal akhir finalisasi.",
                           ),
                     }}
                  >
                     {(field) => <field.DatePicker label="Batas Perbaikan Berkas" col="2" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="tanggal_pengumuman"
                     validators={{
                        onChangeListenTo: ["tanggal_akhir_finalisasi"],
                        onChange: ({ value, fieldApi }) =>
                           notBefore(
                              String(value ?? ""),
                              String(fieldApi.form.getFieldValue("tanggal_akhir_finalisasi")),
                              "Tanggal pengumuman tidak boleh sebelum batas finalisasi.",
                           ),
                     }}
                  >
                     {(field) => <field.DatePicker label="Tanggal Pengumuman" col="2" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
