import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { defaultValues, endpoint, type FormOptions, type FormValues } from "../../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { enumToLabel, joinNullable, resetFields, useSelectOptions } from "@/lib/utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { MatakuliahKurikulum } from "@/lib/types/matakuliah_kurikulum";
import { useState } from "react";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import dayjs from "dayjs";
import { iya_tidak } from "@/lib/types/iya_tidak";

const parseKurikulumProdi = (value: string): { id_tahun_kurikulum: string }[] => {
   try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? (parsed as { id_tahun_kurikulum: string }[]) : [];
   } catch {
      return [];
   }
};

export const KelasForms = withForm({
   defaultValues: defaultValues as FormValues,
   props: {
      contentOptions: {} as FormOptions,
   },
   render: function Render({ form, contentOptions }) {
      const [paramsCariMatakuliah, setParamsCariMatakuliah] = useState<{
         id_program_studi: string;
         id_tahun_kurikulum: string;
      }>({
         id_program_studi: "",
         id_tahun_kurikulum: "",
      });

      const { content: daftarMatakuliah } = useGetQueryDetail<MatakuliahKurikulum[]>({
         endpoint: `${endpoint}/cari-matakuliah`,
         params: Object.values(paramsCariMatakuliah).every(Boolean) ? paramsCariMatakuliah : {},
      });

      const optionsMatakuliah = useSelectOptions(
         Array.isArray(daftarMatakuliah)
            ? daftarMatakuliah.map((item) => ({
                 value: String(item.id_matakuliah),
                 label: joinNullable(
                    item.matakuliah.kode,
                    item.matakuliah.nama,
                    `(${joinNullable(`${item.matakuliah.sks} SKS`, `SEMESTER ${item.semester}`)})`,
                 ),
                 sks: String(item.matakuliah.sks),
              }))
            : [],
         "value",
         "label",
         {
            sks: "sks",
         },
      );

      const optionsPeriode = useSelectOptions(contentOptions.periode, "id_periode", "nama", {
         tanggal_awal_kuliah: "tanggal_awal_kuliah",
         tanggal_akhir_kuliah: "tanggal_akhir_kuliah",
      });
      const optionsProgramStudi = useSelectOptions(
         contentOptions.program_studi?.map((item) => ({
            id: String(item.id),
            nama: joinNullable(item.tingkat_pend.jenjang, item.nama),
            kurikulum_prodi: JSON.stringify(item.kurikulum_prodi),
         })),
         "id",
         "nama",
         {
            kurikulum_prodi: "kurikulum_prodi",
         },
      );
      const optionsTahunKurikulum = useSelectOptions(contentOptions.tahun_kurikulum, "id", "tahun");
      const optionsSistemKuliah = useSelectOptions(contentOptions.sistem_kuliah, "id", "nama");
      const optionsLingkupKelas = useSelectOptions(contentOptions.lingkup_kelas, "id", "nama");
      const optionsModeKelas = useSelectOptions(contentOptions.mode_kelas, "id", "nama");
      const optionsIyaTidak = useSelectOptions(
         Object.keys(iya_tidak).map((item) => ({ value: item, label: enumToLabel(item) })),
         "value",
         "label",
      );

      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_periode"
                     validators={{
                        onChange: ({ value, fieldApi }) => {
                           if (value) {
                              fieldApi.form.setFieldValue(
                                 "tanggal_mulai",
                                 dayjs(optionsPeriode.find((e) => e.value === value)?.tanggal_awal_kuliah).format("YYYY-MM-DD"),
                              );
                              fieldApi.form.setFieldValue(
                                 "tanggal_selesai",
                                 dayjs(optionsPeriode.find((e) => e.value === value)?.tanggal_akhir_kuliah).format("YYYY-MM-DD"),
                              );
                           }

                           return composeValidators(required, (val) => notInList(val, optionsPeriode))(String(value));
                        },
                     }}
                  >
                     {(field) => <field.Select col="2" label="Periode Akademik" error={getFieldError(field)} options={optionsPeriode} />}
                  </form.AppField>
                  <form.AppField
                     name="id_tahun_kurikulum"
                     validators={{
                        onChange: ({ value }) => {
                           if (value) {
                              setParamsCariMatakuliah((prev) => {
                                 if (prev.id_tahun_kurikulum === value) return prev;
                                 return { ...prev, id_tahun_kurikulum: value };
                              });
                           }

                           return composeValidators(required, (val) => notInList(val, optionsTahunKurikulum))(String(value));
                        },
                     }}
                  >
                     {(field) => (
                        <field.Combobox col="2" label="Tahun Kurikulum" error={getFieldError(field)} options={optionsTahunKurikulum} />
                     )}
                  </form.AppField>
                  <form.Subscribe selector={(state) => [state.values.id_tahun_kurikulum] as const}>
                     {([id_tahun_kurikulum]) => {
                        return (
                           <form.AppField
                              name="id_program_studi"
                              validators={{
                                 onChange: ({ value, fieldApi }) => {
                                    if (value) {
                                       const parse = JSON.parse(
                                          optionsProgramStudi.find((e) => e.value === value)?.kurikulum_prodi ?? "[]",
                                       ) as { id_tahun_kurikulum: string; id: string }[];
                                       const id_kurikulum_prodi = parse.find(
                                          (e) => String(e.id_tahun_kurikulum) === id_tahun_kurikulum,
                                       )?.id;

                                       fieldApi.form.setFieldValue("id_kurikulum_prodi", String(id_kurikulum_prodi));
                                       setParamsCariMatakuliah((prev) => {
                                          if (prev.id_program_studi === value) return prev;
                                          return { ...prev, id_program_studi: value };
                                       });
                                    }

                                    return composeValidators(required)(String(value));
                                 },
                              }}
                           >
                              {(field) => (
                                 <field.Combobox
                                    col="3"
                                    label="Program Studi"
                                    error={getFieldError(field)}
                                    options={optionsProgramStudi.filter((prodi) =>
                                       parseKurikulumProdi(prodi.kurikulum_prodi).some(
                                          (kurikulum) => String(kurikulum.id_tahun_kurikulum) === id_tahun_kurikulum,
                                       ),
                                    )}
                                    disabled={id_tahun_kurikulum ? false : true}
                                 />
                              )}
                           </form.AppField>
                        );
                     }}
                  </form.Subscribe>
                  <form.Subscribe selector={(state) => [state.values.id_program_studi, state.values.id_tahun_kurikulum] as const}>
                     {([id_program_studi, id_tahun_kurikulum]) => {
                        return (
                           <form.AppField
                              name="id_matakuliah"
                              validators={{
                                 onChange: ({ value }) => composeValidators(required)(String(value)),
                              }}
                           >
                              {(field) => (
                                 <field.Combobox
                                    col="5"
                                    label="Mata Kuliah"
                                    error={getFieldError(field)}
                                    options={optionsMatakuliah}
                                    disabled={!(id_program_studi && id_tahun_kurikulum)}
                                 />
                              )}
                           </form.AppField>
                        );
                     }}
                  </form.Subscribe>
               </div>
               <div className="row">
                  <form.AppField
                     name="nama"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="2" label="Nama Kelas" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="id_sistem_kuliah"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsSistemKuliah))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Sistem Kuliah" error={getFieldError(field)} options={optionsSistemKuliah} />}
                  </form.AppField>
                  <form.AppField
                     name="kapasitas"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input type="number" col="2" label="Kapasitas" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_mulai"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker col="2" label="Tanggal Mulai" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_selesai"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker col="2" label="Tanggal Selesai" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="jumlah_pertemuan"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input type="number" col="2" label="Jumlah Pertemuan" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="id_lingkup_kelas"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsLingkupKelas))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Linkup Kelas" error={getFieldError(field)} options={optionsLingkupKelas} />}
                  </form.AppField>
                  <form.AppField
                     name="id_mode_kelas"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsModeKelas))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Mode Kelas" error={getFieldError(field)} options={optionsModeKelas} />}
                  </form.AppField>
                  <form.AppField
                     name="is_mbkm"
                     validators={{
                        onChange: ({ value, fieldApi }) => {
                           if (value && value === "TIDAK") {
                              resetFields(fieldApi.form, ["nama_kelas_mbkm", "tanggal_tutup_mbkm"]);
                           }

                           return composeValidators(required, (val) => notInList(val, optionsIyaTidak))(String(value));
                        },
                     }}
                  >
                     {(field) => <field.Select col="2" label="MBKM" error={getFieldError(field)} options={optionsIyaTidak} />}
                  </form.AppField>
                  <form.Subscribe selector={(state) => [state.values.is_mbkm] as const}>
                     {([is_mbkm]) => {
                        return (
                           <>
                              <form.AppField
                                 name="nama_kelas_mbkm"
                                 validators={{
                                    onChange: ({ value }) => (is_mbkm === "IYA" ? composeValidators(required)(String(value)) : undefined),
                                 }}
                              >
                                 {(field) => (
                                    <field.Input
                                       col="3"
                                       label="Nama Kelas MBKM"
                                       error={getFieldError(field)}
                                       disabled={is_mbkm === "IYA" ? false : true}
                                    />
                                 )}
                              </form.AppField>
                              <form.AppField
                                 name="tanggal_tutup_mbkm"
                                 validators={{
                                    onChange: ({ value }) => (is_mbkm === "IYA" ? composeValidators(required)(String(value)) : undefined),
                                 }}
                              >
                                 {(field) => (
                                    <field.DatePicker
                                       col="2"
                                       label="Tgl. Tutup Pendaftaran MBKM"
                                       error={getFieldError(field)}
                                       disabled={is_mbkm === "IYA" ? false : true}
                                    />
                                 )}
                              </form.AppField>
                           </>
                        );
                     }}
                  </form.Subscribe>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
