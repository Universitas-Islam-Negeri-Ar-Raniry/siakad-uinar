import { FieldGroup } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { aturanTugasAkhirFormDefaults } from "@/lib/types/aturan_tugas_akhir";
import type { ContentOptionsForms } from "../utils";
import { joinNullable, useSelectOptions } from "@/lib/utils";

export const DefaultForms = withForm({
   defaultValues: { ...aturanTugasAkhirFormDefaults, unit: "" },
   props: {
      contentOptions: {} as ContentOptionsForms,
   },
   render: function Render({ form, contentOptions }) {
      const optionsUniversitas = useSelectOptions(
         [
            {
               value: "UIN",
               label: "UIN Ar - Raniry Banda Aceh",
               level: "UNIVERSITAS",
            },
         ],
         "value",
         "label",
      );

      const optionsFakultas = useSelectOptions(
         contentOptions?.fakultas?.map((item) => ({
            ...item,
            level: "FAKULTAS",
         })) ?? [],
         "id",
         "nama",
      );

      const optionsProgramStudi = useSelectOptions(
         contentOptions?.program_studi?.map((item) => ({
            ...item,
            label: joinNullable(item?.tingkat_pend?.jenjang, item?.nama),
            level: "PROGRAM_STUDI",
         })) ?? [],
         "id",
         "label",
      );

      const optionsUnit = useSelectOptions(
         [...optionsUniversitas, ...optionsFakultas, ...optionsProgramStudi]?.map((item) => ({
            ...item,
            value: `${item.level}-${item.value}`,
            label: item.label,
         })),
         "value",
         "label",
      );

      const optionsPeriode = useSelectOptions(contentOptions?.periode ?? [], "id_periode", "nama");

      const optionsJenisAktivitas = useSelectOptions(contentOptions?.jenis_aktivitas_mahasiswa ?? [], "id", "nama");

      return (
         <FieldGroup className="gap-3">
            <div className="row">
               <form.AppField
                  name="unit"
                  validators={{
                     onChange: ({ value }) => {
                        if (value) {
                           const selected = optionsUnit.find((e) => e.value === value);
                           const level = String(selected?.level);

                           form.setFieldValue("level", level);

                           if (level === "FAKULTAS") {
                              form.setFieldValue("id_fakultas", String(selected?.id));
                           } else if (level === "PROGRAM_STUDI") {
                              const programStudi = contentOptions?.program_studi?.find((item) => item.id === String(selected?.id));

                              form.setFieldValue("id_program_studi", String(programStudi?.id ?? ""));

                              const idJenisAktivitasMahasiswa =
                                 programStudi?.informasi_akademik_program_studi?.id_jenis_aktivitas_mahasiswa;

                              form.setFieldValue(
                                 "id_jenis_aktivitas_mahasiswa",
                                 idJenisAktivitasMahasiswa ? String(idJenisAktivitasMahasiswa) : "",
                              );
                           }
                        }

                        return composeValidators(required)(String(value));
                     },
                  }}
               >
                  {(field) => <field.Combobox col="4" label="Unit" error={getFieldError(field)} options={optionsUnit} />}
               </form.AppField>
               <form.AppField
                  name="id_periode"
                  validators={{
                     onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPeriode))(String(value)),
                  }}
               >
                  {(field) => (
                     <field.Combobox col="2" label="Periode Mulai Berlaku" error={getFieldError(field)} options={optionsPeriode} />
                  )}
               </form.AppField>
               <form.AppField
                  name="id_jenis_aktivitas_mahasiswa"
                  validators={{
                     onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisAktivitas))(String(value)),
                  }}
               >
                  {(field) => (
                     <field.Combobox col="3" label="Jenis Tugas Akhir" error={getFieldError(field)} options={optionsJenisAktivitas} />
                  )}
               </form.AppField>
            </div>
         </FieldGroup>
      );
   },
});
