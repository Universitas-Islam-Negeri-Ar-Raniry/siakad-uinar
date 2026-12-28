import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { IsAktifStatusEnum } from "@/lib/types/isaktifstatusenum";
import { enumToLabel } from "@/lib/utils";

/** Selaras dengan schema service: number, minimum 1; IPK maksimal 4. Koma desimal diterima. */
const validIpk = (value: string) => {
   const ipk = Number(value.trim().replace(",", "."));
   if (!Number.isFinite(ipk)) return "Harus berupa angka";
   if (ipk < 1 || ipk > 4) return "IPK harus antara 1 dan 4";
   return undefined;
};

export const InformasiAkademikForms = withForm({
   props: {
      optionsJenisAktivitas: [] as { value: string; label: string }[],
   },
   render: function Render({ form, optionsJenisAktivitas }) {
      return (
         <FieldSet className="mt-4">
            <FieldLegend>Informasi Akademik</FieldLegend>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="informasi_akademik_program_studi.sks_lulus_minimal"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="1" label="SKS Lulus Minimal" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="informasi_akademik_program_studi.ipk_lulus_minimal"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, validIpk)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="1" label="IPK Lulus Minimal" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="informasi_akademik_program_studi.tugas_akhir_wajib_untuk_kelulusan"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) =>
                              notInList(
                                 val,
                                 Object.keys(IsAktifStatusEnum).map((item) => ({ value: item, label: enumToLabel(item) })),
                              ),
                           )(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           col="2"
                           label="Tugas Akhir Menjadi Syarat Kelulusan?"
                           error={getFieldError(field)}
                           options={Object.keys(IsAktifStatusEnum).map((item) => ({ value: item, label: enumToLabel(item) }))}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="informasi_akademik_program_studi.id_jenis_aktivitas_mahasiswa"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisAktivitas))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select col="3" label="Jenis Tugas Akhir" error={getFieldError(field)} options={optionsJenisAktivitas} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="informasi_akademik_program_studi.maks_dosen_pembimbing"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) =>
                              notInList(
                                 val,
                                 Array.from({ length: 9 }, (_, i) => {
                                    const val = i + 1;
                                    return {
                                       value: String(val),
                                       label: String(val),
                                    };
                                 }),
                              ),
                           )(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           col="2"
                           label="Maks. Dosen Pembimbing"
                           error={getFieldError(field)}
                           options={Array.from({ length: 9 }, (_, i) => {
                              const val = i + 1;
                              return {
                                 value: String(val),
                                 label: String(val),
                              };
                           })}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="informasi_akademik_program_studi.maks_dosen_penguji"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) =>
                              notInList(
                                 val,
                                 Array.from({ length: 9 }, (_, i) => {
                                    const val = i + 1;
                                    return {
                                       value: String(val),
                                       label: String(val),
                                    };
                                 }),
                              ),
                           )(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           col="2"
                           label="Maks. Dosen Penguji"
                           error={getFieldError(field)}
                           options={Array.from({ length: 9 }, (_, i) => {
                              const val = i + 1;
                              return {
                                 value: String(val),
                                 label: String(val),
                              };
                           })}
                        />
                     )}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
