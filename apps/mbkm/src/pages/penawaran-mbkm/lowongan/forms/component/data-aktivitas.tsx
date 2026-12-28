import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { program_mbkm } from "@/lib/types/program_mbkm";
import { enumToLabel, joinNullable, useSelectOptions } from "@/lib/utils";
import { defaultValues, type ContentOptions } from "../../utils";

const DataAktivitas = withForm({
   defaultValues,
   props: {
      contentOptions: {} as ContentOptions | undefined,
   },
   render: function Render({ form, contentOptions }) {
      const optionsPeriode = useSelectOptions(contentOptions?.periode ?? [], "id_periode", "nama");
      const optionsProgramStudi = useSelectOptions(
         contentOptions?.program_studi?.map((item) => ({
            ...item,
            label: joinNullable(item.tingkat_pend?.jenjang, item.nama),
         })) ?? [],
         "id",
         "label",
      );
      const optionsJenisAktivitas = useSelectOptions(contentOptions?.jenis_aktivitas_mahasiswa ?? [], "id", "nama");
      const optionsProgramMbkm = useSelectOptions(
         Object.keys(program_mbkm).map((item) => ({
            value: item,
            label: enumToLabel(item),
         })),
         "value",
         "label",
      );

      return (
         <FieldSet>
            <FieldLegend>Data Aktivitas</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="judul"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Judul" col="8" error={getFieldError(field)} required />}
                  </form.AppField>
                  <form.AppField
                     name="program_mbkm"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsProgramMbkm))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select label="Program MBKM" col="4" error={getFieldError(field)} options={optionsProgramMbkm} required />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="id_periode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPeriode))(String(value)),
                     }}
                  >
                     {(field) => <field.Combobox label="Periode" col="4" error={getFieldError(field)} options={optionsPeriode} required />}
                  </form.AppField>
                  <form.AppField
                     name="id_jenis_aktivitas_mahasiswa"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisAktivitas))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           label="Jenis Aktivitas"
                           col="8"
                           error={getFieldError(field)}
                           options={optionsJenisAktivitas}
                           required
                        />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="id_unit_pengampu"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsProgramStudi))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox label="Unit Pengampu" col="6" error={getFieldError(field)} options={optionsProgramStudi} required />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="id_unit_pelaksana"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsProgramStudi))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           label="Unit Pelaksana"
                           col="6"
                           error={getFieldError(field)}
                           options={optionsProgramStudi}
                           required
                        />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});

export default DataAktivitas;
