import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";
import { addDays, formatDuration, intervalToDuration, isValid, parseISO } from "date-fns";
import { id } from "date-fns/locale";
import { defaultValues } from "../../utils";

/** Durasi inklusif (tanggal mulai dan selesai ikut dihitung), contoh: "4 bulan 2 hari". */
const hitungDurasi = (tanggalMulai: string, tanggalSelesai: string): string => {
   if (!tanggalMulai || !tanggalSelesai) return "";

   const start = parseISO(tanggalMulai);
   const end = parseISO(tanggalSelesai);
   if (!isValid(start) || !isValid(end) || end < start) return "";

   return formatDuration(intervalToDuration({ start, end: addDays(end, 1) }), {
      format: ["years", "months", "days"],
      locale: id,
   });
};

const RincianAktivitas = withForm({
   defaultValues,
   render: function Render({ form }) {
      return (
         <FieldSet className="mt-4">
            <FieldLegend>Rincian Aktivitas</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="tanggal_mulai"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                     listeners={{
                        onChange: ({ value }) =>
                           form.setFieldValue("durasi_aktivitas", hitungDurasi(value, form.getFieldValue("tanggal_selesai"))),
                     }}
                  >
                     {(field) => <field.DatePicker label="Tanggal Mulai" col="3" error={getFieldError(field)} required futureYears={2} />}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_selesai"
                     listeners={{
                        onChange: ({ value }) =>
                           form.setFieldValue("durasi_aktivitas", hitungDurasi(form.getFieldValue("tanggal_mulai"), value)),
                     }}
                  >
                     {(field) => <field.DatePicker label="Tanggal Selesai" col="3" error={getFieldError(field)} futureYears={2} />}
                  </form.AppField>
                  <form.AppField name="durasi_aktivitas">
                     {(field) => <field.Input label="Durasi Aktivitas" col="3" error={getFieldError(field)} disabled />}
                  </form.AppField>
                  <form.AppField
                     name="kuota"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input type="number" label="Kuota" col="3" error={getFieldError(field)} required />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="tanggal_awal_pendaftaran"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.DatePicker label="Awal Pendaftaran" col="3" error={getFieldError(field)} required futureYears={2} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_akhir_pendaftaran"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.DatePicker label="Akhir Pendaftaran" col="3" error={getFieldError(field)} required futureYears={2} />
                     )}
                  </form.AppField>
                  <form.AppField name="nomor_sk">
                     {(field) => <field.Input label="Nomor SK" col="3" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="tanggal_sk">
                     {(field) => <field.DatePicker label="Tanggal SK" col="3" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="deskripsi">
                     {(field) => <field.TinymceEditor label="Deskripsi" col="12" error={getFieldError(field)} height={300} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="capaian_dan_materi">
                     {(field) => <field.TinymceEditor label="Capaian dan Materi" col="12" error={getFieldError(field)} height={300} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});

export default RincianAktivitas;
