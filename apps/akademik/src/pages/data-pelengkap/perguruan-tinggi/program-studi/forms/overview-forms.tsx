import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { IsAktifStatusEnum } from "@/lib/types/isaktifstatusenum";
import { enumToLabel } from "@/lib/utils";

export const OverviewForms = withForm({
   props: {
      optionsFakultas: [] as { value: string; label: string }[],
      optionsJenjangPendidikan: [] as { value: string; label: string }[],
   },
   render: function Render({ form, optionsFakultas, optionsJenjangPendidikan }) {
      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_fakultas"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsFakultas))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="3" label="Fakultas" error={getFieldError(field)} options={optionsFakultas} />}
                  </form.AppField>
                  <form.AppField
                     name="kode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Kode Prodi" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="3" label="Nama Prodi" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama_en"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="3" label="Nama Prodi (EN)" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama_singkat"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="1" label="Nama Singkat" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="id_jenjang_pend"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) => notInList(val, optionsJenjangPendidikan))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select col="2" label="Jenjang Pendidikan" error={getFieldError(field)} options={optionsJenjangPendidikan} />
                     )}
                  </form.AppField>
                  <form.AppField name="gelar">
                     {(field) => <field.Input col="1" label="Gelar" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="gelar_singkat">
                     {(field) => <field.Input col="1" label="Gelar Singkat" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="gelar_en">
                     {(field) => <field.Input col="1" label="Gelar (EN)" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="gelar_singkat_en">
                     {(field) => <field.Input col="1" label="Gelar Singkat (EN)" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="status"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) =>
                              notInList(
                                 val,
                                 Object.keys(IsAktifStatusEnum).map((item) => ({ value: item, label: item })),
                              ),
                           )(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           col="2"
                           label="Status"
                           error={getFieldError(field)}
                           options={Object.keys(IsAktifStatusEnum).map((item) => ({ value: item, label: enumToLabel(item) }))}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="status_spmb"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) =>
                              notInList(
                                 val,
                                 Object.keys(IsAktifStatusEnum).map((item) => ({ value: item, label: item })),
                              ),
                           )(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           col="2"
                           label="Status di SPMB"
                           error={getFieldError(field)}
                           options={Object.keys(IsAktifStatusEnum).map((item) => ({ value: item, label: enumToLabel(item) }))}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="nomor_urut"
                     validators={{
                        onChange: ({ value }) => {
                           const val = String(value ?? "").trim();
                           return val === "" || /^\d{2}$/.test(val) ? undefined : "Nomor urut harus 2 digit angka";
                        },
                     }}
                  >
                     {(field) => <field.Input col="2" label="Nomor Urut" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
