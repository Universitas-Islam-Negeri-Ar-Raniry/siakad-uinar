import { withForm } from "@/hooks/form";
import { defaultValues, type ContentOptions } from "../../utils";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";

export const DefaultForm = withForm({
   defaultValues,
   props: {
      contentOptions: {} as ContentOptions,
   },
   render: function Render({ form, contentOptions }) {
      const optionsJenisAktivitas = useSelectOptions(contentOptions?.jenis_aktivitas_mahasiswa ?? [], "id", "nama");
      const optionsParentKelompok = useSelectOptions(contentOptions?.kelompok_aktivitas_mahasiswa ?? [], "id", "nama");
      const optionsIyaTidak = useSelectOptions(
         Object.keys(iya_tidak).map((item) => ({
            value: item,
            label: enumToLabel(item),
         })),
         "value",
         "label",
      );
      const optionsJenisPrestasi = useSelectOptions(contentOptions?.jenis_prestasi ?? [], "id", "nama");

      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_jenis_aktivitas_mahasiswa"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisAktivitas))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select col="3" label="Jenis Aktivitas" options={optionsJenisAktivitas} error={getFieldError(field)} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="id_parent"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsParentKelompok))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox col="9" label="Parent Kelompok" options={optionsParentKelompok} error={getFieldError(field)} />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Nama Kelompok" options={optionsParentKelompok} error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="nama_en"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Nama Kelompok (EN)" options={optionsParentKelompok} error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="poin">
                     {(field) => <field.Input type="number" col="2" label="Poin" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="aktif"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Aktif" error={getFieldError(field)} options={optionsIyaTidak} />}
                  </form.AppField>
                  <form.Subscribe selector={(state) => state.values.id_jenis_aktivitas_mahasiswa}>
                     {(id_jenis_aktivitas_mahasiswa) => {
                        const disabled = id_jenis_aktivitas_mahasiswa === "12" ? false : true;

                        return (
                           <form.AppField
                              name="id_jenis_prestasi"
                              validators={{
                                 onChange: ({ value, fieldApi }) => {
                                    if (fieldApi.form.getFieldValue("id_jenis_aktivitas_mahasiswa") === "12") {
                                       return composeValidators(required, (val) => notInList(val, optionsJenisPrestasi))(String(value));
                                    }

                                    return undefined;
                                 },
                              }}
                           >
                              {(field) => (
                                 <field.Select
                                    col="2"
                                    label="Jenis Prestasi"
                                    error={getFieldError(field)}
                                    options={optionsJenisPrestasi}
                                    disabled={disabled}
                                 />
                              )}
                           </form.AppField>
                        );
                     }}
                  </form.Subscribe>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
