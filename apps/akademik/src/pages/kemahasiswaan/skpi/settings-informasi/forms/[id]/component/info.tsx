import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defaultValues, type ContentOptions } from "../../../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { useSelectOptions } from "@/lib/utils";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";

export const Info = withForm({
   defaultValues,
   props: {
      contentOptions: {} as ContentOptions,
   },
   render: function Render({ form, contentOptions }) {
      const optionsTingkatPend = useSelectOptions(contentOptions?.tingkat_pend ?? [], "id", "jenjang.keterangan");

      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="info_skpi.id_program_studi">
                     {(field) => <field.Input col="3" label="Program Studi" error={getFieldError(field)} disabled={true} />}
                  </form.AppField>
                  <form.AppField
                     name="info_skpi.id_tingkat_pend_lanjutan"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsTingkatPend))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select col="2" label="Jenjang Pendidikan Lanjut" error={getFieldError(field)} options={optionsTingkatPend} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="info_skpi.syarat_penerimaan"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="3" label="Syarat Penerimaan" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="info_skpi.syarat_penerimaan_en"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="4" label="Syarat Penerimaan (EN)" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="info_skpi.lama_studi"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Lama Studi" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="info_skpi.jenis_pendidikan"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Jenis Pendidikan" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="info_skpi.jenis_pendidikan_en"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Jenis Pendidikan (EN)" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="info_skpi.jenis_pendidikan_lanjut"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Jenis Pendidikan Lanjut" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="info_skpi.jenis_pendidikan_lanjut_en"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Jenis Pendidikan Lanjut (EN)" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="info_skpi.level_kkni">
                     {(field) => <field.Input col="2" label="Level KKNI" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="info_skpi.status_profesi">
                     {(field) => <field.Input col="2" label="Status Profesi" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="info_skpi.bahasa_pengantar"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Bahasa Pengantar" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="info_skpi.bahasa_pengantar_en">
                     {(field) => <field.Input col="2" label="Bahasa Pengantar (EN)" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
