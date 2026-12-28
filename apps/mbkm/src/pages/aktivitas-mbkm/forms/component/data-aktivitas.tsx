import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { program_mbkm } from "@/lib/types/program_mbkm";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { defaultValues, useMahasiswaOptions, type ContentOptions, type MahasiswaOption } from "../../utils";

const DataAktivitas = withForm({
   defaultValues,
   props: {
      contentOptions: {} as ContentOptions | undefined,
      selectedMahasiswa: null as MahasiswaOption | null,
   },
   render: function Render({ form, contentOptions, selectedMahasiswa }) {
      const {
         options: optionsMahasiswa,
         setSearch: setSearchMahasiswa,
         isLoading: isLoadingMahasiswa,
      } = useMahasiswaOptions(selectedMahasiswa);

      const optionsPeriode = useSelectOptions(contentOptions?.periode ?? [], "id_periode", "nama");
      const optionsJenisAktivitas = useSelectOptions(contentOptions?.jenis_aktivitas_mahasiswa ?? [], "id", "nama");
      const optionsStatus = useSelectOptions(contentOptions?.status_aktivitas_mbkm ?? [], "id", "nama");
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
                     name="id_riwayat_pendidikan"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           label="Mahasiswa"
                           col="8"
                           error={getFieldError(field)}
                           options={optionsMahasiswa}
                           onSearch={setSearchMahasiswa}
                           isLoading={isLoadingMahasiswa}
                           placeholder="NIM atau nama mahasiswa"
                           required
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="id_periode"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPeriode))(String(value)),
                     }}
                  >
                     {(field) => <field.Combobox label="Periode" col="4" error={getFieldError(field)} options={optionsPeriode} required />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="id_jenis_aktivitas_mahasiswa"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisAktivitas))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           label="Jenis Aktivitas"
                           col="6"
                           error={getFieldError(field)}
                           options={optionsJenisAktivitas}
                           required
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="program_mbkm"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsProgramMbkm))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select label="Program MBKM" col="3" error={getFieldError(field)} options={optionsProgramMbkm} required />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="id_status_aktivitas_mbkm"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsStatus))(String(value)),
                     }}
                  >
                     {(field) => <field.Select label="Status" col="3" error={getFieldError(field)} options={optionsStatus} required />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="judul"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Judul" col="6" error={getFieldError(field)} required />}
                  </form.AppField>
                  <form.AppField name="judul_en">
                     {(field) => <field.Input label="Judul (Inggris)" col="6" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});

export default DataAktivitas;
