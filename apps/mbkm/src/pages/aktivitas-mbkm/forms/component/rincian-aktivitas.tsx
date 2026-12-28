import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, required } from "@/hooks/validation-schema";
import { defaultValues } from "../../utils";

const tanggalSelesaiValid = (tanggalMulai: string, tanggalSelesai: string) => {
   if (tanggalMulai && tanggalSelesai && tanggalSelesai < tanggalMulai) {
      return "Tanggal selesai tidak boleh sebelum tanggal mulai.";
   }

   return undefined;
};

const RincianAktivitas = withForm({
   defaultValues,
   props: {
      linkFilePendukung: "" as string | undefined,
      namaFilePendukung: "" as string | undefined,
   },
   render: function Render({ form, linkFilePendukung, namaFilePendukung }) {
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
                  >
                     {(field) => <field.DatePicker label="Tanggal Mulai" col="3" error={getFieldError(field)} required futureYears={2} />}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_selesai"
                     validators={{
                        onChangeListenTo: ["tanggal_mulai"],
                        onChange: ({ value, fieldApi }) =>
                           composeValidators(required, (val) => tanggalSelesaiValid(fieldApi.form.getFieldValue("tanggal_mulai"), val))(
                              String(value),
                           ),
                     }}
                  >
                     {(field) => <field.DatePicker label="Tanggal Selesai" col="3" error={getFieldError(field)} required futureYears={2} />}
                  </form.AppField>
                  <form.AppField
                     name="nomor_sk"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Nomor SK" col="3" error={getFieldError(field)} required />}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_sk"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker label="Tanggal SK" col="3" error={getFieldError(field)} required />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="file_pendukung">
                     {(field) => <field.Input type="file" label="File Pendukung" col="4" error={getFieldError(field)} />}
                  </form.AppField>
                  {linkFilePendukung && (
                     <div className="col-12 col-md-8 flex items-end">
                        <a href={linkFilePendukung} target="_blank" rel="noopener noreferrer" className="text-sm text-primary underline">
                           Lihat file pendukung saat ini{namaFilePendukung && ` (${namaFilePendukung})`}
                        </a>
                     </div>
                  )}
               </div>
               <div className="row">
                  <form.AppField name="deskripsi">
                     {(field) => <field.TextArea label="Deskripsi" col="12" error={getFieldError(field)} />}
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
