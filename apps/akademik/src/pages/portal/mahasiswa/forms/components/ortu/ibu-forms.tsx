import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { appFormsValues, type ContentOptions } from "../../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { useSelectOptions } from "@/lib/utils";
import { composeValidators, maxLength, minLength, notInList, required } from "@/hooks/validation-schema";

export const IbuForms = withForm({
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
            <FieldLegend>Ibu</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="ibu.nik"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(
                              (val) => minLength(val, 16),
                              (val) => maxLength(val, 16),
                           )(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="NIK Ibu" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="ibu.nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Nama Ibu" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="ibu.tanggal_lahir">
                     {(field) => <field.DatePicker label="Tanggal Lahir Ibu" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="ibu.id_pendidikan"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsJenjangPendidikan))(String(value)),
                     }}
                  >
                     {(field) => <field.Select label="Pendidikan Ibu" error={getFieldError(field)} options={optionsJenjangPendidikan} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="ibu.id_pekerjaan"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsPekerjaan))(String(value)),
                     }}
                  >
                     {(field) => <field.Select label="Pekerjaan Ibu" error={getFieldError(field)} options={optionsPekerjaan} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="ibu.id_penghasilan"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsPenghasilan))(String(value)),
                     }}
                  >
                     {(field) => <field.Select label="Penghasilan Ibu" error={getFieldError(field)} options={optionsPenghasilan} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="ibu.id_kebutuhan_khusus"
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
