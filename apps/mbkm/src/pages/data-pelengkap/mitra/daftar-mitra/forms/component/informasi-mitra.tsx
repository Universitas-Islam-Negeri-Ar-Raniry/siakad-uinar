import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useSelectOptions } from "@/lib/utils";
import { defaultValues, type ContentOptions } from "../../utils";

export const InformasiMitra = withForm({
   defaultValues,
   props: {
      contentOptions: {} as ContentOptions | undefined,
   },
   render: function Render({ form, contentOptions }) {
      const optionsJenisMitra = useSelectOptions(contentOptions?.jenis_mitra ?? [], "id", "nama");
      const optionsJenisIndustri = useSelectOptions(contentOptions?.jenis_industri ?? [], "id", "nama");
      const optionsUkuranMitra = useSelectOptions(contentOptions?.ukuran_mitra ?? [], "id", "nama");

      return (
         <FieldSet>
            <FieldLegend>Informasi Mitra</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Nama Mitra" col="4" error={getFieldError(field)} required />}
                  </form.AppField>
                  <form.AppField
                     name="id_jenis_mitra"
                     validators={{
                        onChange: ({ value }) => notInList(String(value), optionsJenisMitra),
                     }}
                  >
                     {(field) => <field.Combobox label="Jenis Mitra" col="6" error={getFieldError(field)} options={optionsJenisMitra} />}
                  </form.AppField>
                  <form.AppField
                     name="id_jenis_industri"
                     validators={{
                        onChange: ({ value }) => notInList(String(value), optionsJenisIndustri),
                     }}
                  >
                     {(field) => (
                        <field.Combobox label="Jenis Industri" col="2" error={getFieldError(field)} options={optionsJenisIndustri} />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="id_ukuran_mitra"
                     validators={{
                        onChange: ({ value }) => notInList(String(value), optionsUkuranMitra),
                     }}
                  >
                     {(field) => <field.Combobox label="Ukuran Mitra" col="2" error={getFieldError(field)} options={optionsUkuranMitra} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
