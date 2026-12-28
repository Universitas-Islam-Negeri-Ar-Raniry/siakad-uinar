import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { appFormsValues, type ContentOptions } from "../../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { useSelectOptions } from "@/lib/utils";
import { composeValidators, maxLength, minLength, notInList } from "@/hooks/validation-schema";

export const AyahForms = withForm({
   defaultValues: appFormsValues,
   props: {
      contentOptions: {} as ContentOptions,
   },
   render: function Render({ form, contentOptions }) {
      const optionsJenjangPendidikan = useSelectOptions(contentOptions?.jenjang_pend, "id", "nama");
      const optionsPekerjaan = useSelectOptions(contentOptions?.pekerjaan, "id", "nama");
      const optionsPenghasilan = useSelectOptions(contentOptions?.penghasilan, "id", "nama");
      const optionsKebutuhanKhusus = useSelectOptions(contentOptions?.kebutuhan_khusus, "id", "nama");

      return (
         <FieldSet>
            <FieldLegend>Ayah</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="ayah.nik"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(
                              (val) => minLength(val, 16),
                              (val) => maxLength(val, 16),
                           )(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="NIK Ayah" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="ayah.nama">
                     {(field) => <field.Input label="Nama Ayah" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="ayah.tanggal_lahir">
                     {(field) => <field.DatePicker label="Tanggal Lahir Ayah" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="ayah.id_pendidikan"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsJenjangPendidikan))(String(value)),
                     }}
                  >
                     {(field) => <field.Select label="Pendidikan Ayah" error={getFieldError(field)} options={optionsJenjangPendidikan} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="ayah.id_pekerjaan"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsPekerjaan))(String(value)),
                     }}
                  >
                     {(field) => <field.Select label="Pekerjaan Ayah" error={getFieldError(field)} options={optionsPekerjaan} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="ayah.id_penghasilan"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsPenghasilan))(String(value)),
                     }}
                  >
                     {(field) => <field.Select label="Penghasilan Ayah" error={getFieldError(field)} options={optionsPenghasilan} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="ayah.id_kebutuhan_khusus"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsKebutuhanKhusus))(String(value)),
                     }}
                  >
                     {(field) => <field.Combobox label="Kebutuhan Khusus" error={getFieldError(field)} options={optionsKebutuhanKhusus} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
