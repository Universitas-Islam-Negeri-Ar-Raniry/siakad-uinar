import { withForm } from "@/hooks/form";
import { defaultValues, type ContentOptions } from "../../../utils";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { getFieldError } from "@/hooks/get-field-error";
import { useSelectOptions } from "@/lib/utils";

export const Akreditasi = withForm({
   defaultValues,
   props: {
      contentOptions: {} as ContentOptions,
   },
   render: function Render({ form, contentOptions }) {
      const optionsAkreditasi = useSelectOptions(contentOptions?.akreditasi ?? [], "id", "nama");

      return (
         <FieldSet className="mt-4">
            <FieldLegend>Akreditasi</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="lembaga_akreditasi">
                     {(field) => <field.Input col="2" label="Lembaga Akreditasi" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="id_akreditasi">
                     {(field) => (
                        <field.Select col="2" label="Peringkat Akreditasi" error={getFieldError(field)} options={optionsAkreditasi} />
                     )}
                  </form.AppField>
                  <form.AppField name="nilai_akreditasi">
                     {(field) => <field.Input col="2" label="Nilai Akreditasi" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="nomor_sk_akreditasi">
                     {(field) => <field.Input col="2" label="Nomor SK Akreditasi" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="tanggal_sk_akreditasi">
                     {(field) => <field.DatePicker col="2" label="Tanggal SK Akreditasi" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="tanggal_berlaku_akreditasi">
                     {(field) => <field.DatePicker col="2" label="Tanggal Berlaku Akreditasi" error={getFieldError(field)} futureYears={5} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="tanggal_berakhir_akreditasi">
                     {(field) => <field.DatePicker col="2" label="Tanggal Berakhir Akreditasi" error={getFieldError(field)} futureYears={5} />}
                  </form.AppField>
                  <form.AppField name="sertifikat_akreditasi">
                     {(field) => <field.Input type="file" col="2" label="File Sertifikat Akreditasi" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
