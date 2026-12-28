import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { initDefaultValue } from "../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { enumToLabel } from "@/lib/utils";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { IsIya } from "@/lib/types/isiya";
import { IsAda } from "@/lib/types/isada";

export const DefaultForms = withForm({
   defaultValues: initDefaultValue,
   props: {
      optionsTahunKurikulum: [] as { value: string; label: string }[],
      optionsMappingJenisMatakuliah: [] as { value: string; label: string }[],
      optionsProgramStudi: [] as { value: string; label: string }[],
      optionsKelompokMatakuliah: [] as { value: string; label: string }[],
   },
   render: function Render({ form, optionsTahunKurikulum, optionsMappingJenisMatakuliah, optionsProgramStudi, optionsKelompokMatakuliah }) {
      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_tahun_kurikulum"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsTahunKurikulum))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select col="2" label="Tahun Kurikulum" error={getFieldError(field)} options={optionsTahunKurikulum} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="kode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Kode Mata Kuliah" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="3" label="Nama Mata Kuliah" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="nama_en">
                     {(field) => <field.Input col="3" label="Nama Mata Kuliah (EN)" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="sks"
                     validators={{
                        onChangeListenTo: ["sks_praktek", "sks_praktek_lapangan", "sks_simulasi", "sks_tatap_muka"],
                        onChange: ({ value, fieldApi }) => {
                           const sks_praktek = Number(fieldApi.form.getFieldValue("sks_praktek"));
                           const sks_praktek_lapangan = Number(fieldApi.form.getFieldValue("sks_praktek_lapangan"));
                           const sks_simulasi = Number(fieldApi.form.getFieldValue("sks_simulasi"));
                           const sks_tatap_muka = Number(fieldApi.form.getFieldValue("sks_tatap_muka"));

                           const total = String(sks_praktek + sks_praktek_lapangan + sks_simulasi + sks_tatap_muka);
                           if (value !== total) {
                              fieldApi.form.setFieldValue("sks", total);
                           }
                        },
                     }}
                  >
                     {(field) => <field.Input disabled={true} col="2" label="Total SKS" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="sks_tatap_muka">
                     {(field) => <field.Input col="2" label="SKS Tatap Muka" error={getFieldError(field)} type="number" />}
                  </form.AppField>
                  <form.AppField name="sks_praktek">
                     {(field) => <field.Input col="2" label="SKS Praktikum" error={getFieldError(field)} type="number" />}
                  </form.AppField>
                  <form.AppField name="sks_praktek_lapangan">
                     {(field) => <field.Input col="2" label="SKS Praktek Lapangan" error={getFieldError(field)} type="number" />}
                  </form.AppField>
                  <form.AppField name="sks_simulasi">
                     {(field) => <field.Input col="2" label="SKS Simulasi" error={getFieldError(field)} type="number" />}
                  </form.AppField>
                  <form.AppField name="metode_kuliah">
                     {(field) => <field.Input col="4" label="Metode Kuliah" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="id_mapping_jenis_matakuliah"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) => notInList(val, optionsMappingJenisMatakuliah))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           col="3"
                           label="Jenis Mata Kuliah"
                           error={getFieldError(field)}
                           options={optionsMappingJenisMatakuliah}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="id_program_studi"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsProgramStudi))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="3" label="Unit Pengampu" error={getFieldError(field)} options={optionsProgramStudi} />}
                  </form.AppField>
                  <form.AppField
                     name="merupakan_mku"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) =>
                              notInList(
                                 val,
                                 Object.keys(IsIya).map((item) => ({ value: item, label: enumToLabel(item) })),
                              ),
                           )(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           col="2"
                           label="Merupakan MKU"
                           error={getFieldError(field)}
                           options={Object.keys(IsIya).map((item) => ({ value: item, label: enumToLabel(item) }))}
                        />
                     )}
                  </form.AppField>
                  <form.AppField name="tanggal_mulai_efektif">
                     {(field) => <field.DatePicker col="2" label="Mulai Efektif" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="tanggal_akhir_efektif">
                     {(field) => <field.DatePicker col="2" label="Akhir Efektif" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="ada_sap"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators((val) =>
                              notInList(
                                 val,
                                 Object.keys(IsAda).map((item) => ({ value: item, label: enumToLabel(item) })),
                              ),
                           )(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           col="2"
                           label="Ada SAP?"
                           error={getFieldError(field)}
                           options={Object.keys(IsAda).map((item) => ({ value: item, label: enumToLabel(item) }))}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="ada_silabus"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators((val) =>
                              notInList(
                                 val,
                                 Object.keys(IsAda).map((item) => ({ value: item, label: enumToLabel(item) })),
                              ),
                           )(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           col="2"
                           label="Ada Silabus?"
                           error={getFieldError(field)}
                           options={Object.keys(IsAda).map((item) => ({ value: item, label: enumToLabel(item) }))}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="ada_bahan_ajar"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators((val) =>
                              notInList(
                                 val,
                                 Object.keys(IsAda).map((item) => ({ value: item, label: enumToLabel(item) })),
                              ),
                           )(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           col="2"
                           label="Ada Bahan Ajar?"
                           error={getFieldError(field)}
                           options={Object.keys(IsAda).map((item) => ({ value: item, label: enumToLabel(item) }))}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="ada_acara_praktek"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators((val) =>
                              notInList(
                                 val,
                                 Object.keys(IsAda).map((item) => ({ value: item, label: enumToLabel(item) })),
                              ),
                           )(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           col="2"
                           label="Ada Acara Praktek?"
                           error={getFieldError(field)}
                           options={Object.keys(IsAda).map((item) => ({ value: item, label: enumToLabel(item) }))}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="ada_diktat"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators((val) =>
                              notInList(
                                 val,
                                 Object.keys(IsAda).map((item) => ({ value: item, label: enumToLabel(item) })),
                              ),
                           )(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           col="2"
                           label="Ada Diktat?"
                           error={getFieldError(field)}
                           options={Object.keys(IsAda).map((item) => ({ value: item, label: enumToLabel(item) }))}
                        />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="id_kelompok_matakuliah"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) => notInList(val, optionsKelompokMatakuliah))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           col="4"
                           label="Kelompok Mata Kuliah"
                           error={getFieldError(field)}
                           options={optionsKelompokMatakuliah}
                        />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
