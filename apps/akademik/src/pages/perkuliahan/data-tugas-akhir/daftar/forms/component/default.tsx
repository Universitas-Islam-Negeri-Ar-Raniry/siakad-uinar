import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { appFormValues, endpoint, type ContentOptions } from "../../utils";
import { getFieldError } from "@/hooks/get-field-error";
import { useState } from "react";
import { enumToLabel, joinNullable, useCariMahasiswa, useSelectOptions } from "@/lib/utils";
import { status_tugas_akhir } from "@/lib/types/status_tugas_akhir";
import { useGetQuery } from "@/hooks/use-get-query";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import type { TugasAkhir } from "@/lib/types/tugas_akhir";
import { useParams } from "react-router-dom";

export const DefaultForms = withForm({
   defaultValues: appFormValues,
   props: {
      contentOptions: {} as ContentOptions,
      contentDetail: {} as TugasAkhir,
   },
   render: function Render({ form, contentOptions, contentDetail }) {
      const { id } = useParams();

      const [searchMahasiswa, setSearchMahasiswa] = useState<string>("");
      const [idMahasiswa, setIdMahasiswa] = useState<string>("");

      const handleSearchMahasiswa = (value: string) => {
         setSearchMahasiswa(value);
      };

      const optionsMahasiswa = [
         ...useCariMahasiswa(searchMahasiswa),
         ...(contentDetail
            ? [
                 {
                    value: String(contentDetail?.id_riwayat_pendidikan),
                    label: joinNullable(
                       contentDetail?.riwayat_pendidikan?.nim,
                       contentDetail?.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa,
                    ),
                 },
              ]
            : []),
      ];
      const optionsStatus = useSelectOptions(
         Object.keys(status_tugas_akhir).map((item) => ({
            value: item,
            label: enumToLabel(item),
         })),
         "value",
         "label",
      );
      const optionsPeriode = useSelectOptions(contentOptions?.periode ?? [], "id_periode", "nama");

      // Tugas akhir yang sudah ada tetap memakai aturannya sendiri, walaupun ada aturan yang lebih baru.
      const { results, isSuccess: tahapTermuat } = useGetQuery({
         endpoint: `${endpoint}/options-form-tahap`,
         usePagination: false,
         params: id ? { id_tugas_akhir: id } : { id_riwayat_pendidikan: idMahasiswa },
         enabled: Boolean(id ?? idMahasiswa),
      });

      const optionsTahap = useSelectOptions(results ?? [], "id", "nama");
      const pesanTahapKosong = tahapTermuat && optionsTahap.length === 0 ? "Tahap tugas akhir untuk mahasiswa ini belum diatur." : "";

      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_riwayat_pendidikan"
                     validators={{
                        onChange: ({ value }) => {
                           setIdMahasiswa(value);

                           return composeValidators(required, (val) => notInList(val, optionsMahasiswa))(String(value));
                        },
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           col="3"
                           label="Mahasiswa"
                           error={getFieldError(field)}
                           options={optionsMahasiswa}
                           onSearch={handleSearchMahasiswa}
                           disabled={Boolean(id)}
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="id_tahap_aturan_tugas_akhir"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsTahap))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select col="2" label="Tahap" error={pesanTahapKosong || getFieldError(field)} options={optionsTahap} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="id_periode_mulai"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPeriode))(String(value)),
                     }}
                  >
                     {(field) => <field.Combobox col="2" label="Periode Mulai" error={getFieldError(field)} options={optionsPeriode} />}
                  </form.AppField>
                  <form.AppField
                     name="id_periode_selesai"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsPeriode))(String(value)),
                     }}
                  >
                     {(field) => <field.Combobox col="2" label="Periode Selesai" error={getFieldError(field)} options={optionsPeriode} />}
                  </form.AppField>
                  <form.AppField
                     name="status"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsStatus))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Status" error={getFieldError(field)} options={optionsStatus} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="judul"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.CustomTinymceEditor
                           col="6"
                           label="Judul Tugas Akhir"
                           height={150}
                           toolbar="bold italic underline"
                           error={getFieldError(field)}
                        />
                     )}
                  </form.AppField>
                  <form.AppField name="judul_en">
                     {(field) => (
                        <field.CustomTinymceEditor col="6" label="Judul Tugas Akhir (EN)" height={150} toolbar="bold italic underline" />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="topik"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.TextArea col="6" label="Topik" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="topik_en">{(field) => <field.TextArea col="6" label="Topik (EN)" />}</form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="tanggal_pengajuan"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker col="2" label="Tanggal Pengajuan" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_mulai"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker col="2" label="Tanggal Mulai" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="tanggal_selesai">{(field) => <field.DatePicker col="2" label="Tanggal Selesai" />}</form.AppField>
                  <form.AppField name="nomor_sk">{(field) => <field.Input col="2" label="Nomor SK" />}</form.AppField>
                  <form.AppField name="tanggal_sk">{(field) => <field.DatePicker col="2" label="Tanggal SK" />}</form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="abstrak">{(field) => <field.TinymceEditor label="Abstrak" height={250} />}</form.AppField>
               </div>
               <div className="row">
                  <form.AppField name="link_berkas_tugas_akhir">
                     {(field) => <field.Input col="6" label="Link File Tugas Akhir (Final)" />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
