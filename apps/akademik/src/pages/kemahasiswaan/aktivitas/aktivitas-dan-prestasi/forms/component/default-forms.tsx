import { withForm } from "@/hooks/form";
import { defaultValues, type ContentOptions } from "../../utils";
import { FieldGroup } from "@/components/ui/field";
import { getFieldError } from "@/hooks/get-field-error";
import { enumToLabel, useCariMahasiswa, useSelectOptions } from "@/lib/utils";
import { jenis_kegiatan_aktivitas } from "@/lib/types/jenis_kegiatan_aktivitas";
import { status_valid_aktivitas } from "@/lib/types/status_valid_aktivitas";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { useState } from "react";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useParams } from "react-router-dom";

export const DefaultForms = withForm({
   defaultValues,
   props: {
      contentOptions: {} as ContentOptions,
      selectedMahasiswa: [] as { value: string; label: string }[],
   },
   render: function Render({ form, contentOptions, selectedMahasiswa }) {
      const { id } = useParams();

      const [searchMahasiswa, setSearchMahasiswa] = useState<string>("");

      const optionsKelompokAktivitas = useSelectOptions(contentOptions?.kelompok_aktivitas_mahasiswa ?? [], "id", "nama");
      const optionsPeriode = useSelectOptions(contentOptions?.periode ?? [], "id_periode", "nama");
      const optionsTingkatPrestasi = useSelectOptions(contentOptions?.tingkat_prestasi ?? [], "id", "nama");
      const optionsPeringkat = useSelectOptions(contentOptions?.peringkat_aktivitas ?? [], "id", "nama");
      const optionsJenisKegiatan = useSelectOptions(
         Object.keys(jenis_kegiatan_aktivitas).map((item) => ({
            value: item,
            label: enumToLabel(item),
         })),
         "value",
         "label",
      );
      const optionsJenisDokumen = useSelectOptions(contentOptions?.jenis_dokumen_pendukung ?? [], "id", "nama");
      const optionsValid = useSelectOptions(
         Object.keys(status_valid_aktivitas).map((item) => ({
            value: item,
            label: enumToLabel(item),
         })),
         "value",
         "label",
      );
      const optionsIyaTidak = useSelectOptions(
         Object.keys(iya_tidak).map((item) => ({
            value: item,
            label: enumToLabel(item),
         })),
         "value",
         "label",
      );
      const optionsMahasiswa = useCariMahasiswa(searchMahasiswa);

      const isEditPage = Boolean(id);

      return (
         <FieldGroup className="gap-3">
            <div className="row">
               <form.AppField
                  name="id_riwayat_pendidikan"
                  validators={{
                     onChange: ({ value }) => {
                        if (!isEditPage) {
                           return composeValidators(required, (val) => notInList(val, optionsMahasiswa))(String(value));
                        }
                        return undefined;
                     },
                  }}
               >
                  {(field) => (
                     <field.Combobox
                        col="4"
                        label="Mahasiswa"
                        error={getFieldError(field)}
                        options={[...optionsMahasiswa, ...selectedMahasiswa]}
                        onSearch={setSearchMahasiswa}
                        disabled={isEditPage}
                     />
                  )}
               </form.AppField>
               <form.AppField
                  name="id_kelompok_aktivitas_mahasiswa"
                  validators={{
                     onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsKelompokAktivitas))(String(value)),
                  }}
               >
                  {(field) => (
                     <field.Combobox
                        col="8"
                        label="Jenis & Kelompok Aktivitas"
                        error={getFieldError(field)}
                        options={optionsKelompokAktivitas}
                     />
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
                  {(field) => <field.Combobox col="2" label="Periode Akademik" error={getFieldError(field)} options={optionsPeriode} />}
               </form.AppField>
               <form.AppField
                  name="nama_aktivitas"
                  validators={{
                     onChange: ({ value }) => composeValidators(required)(String(value)),
                  }}
               >
                  {(field) => <field.Input col="5" label="Nama Aktivitas" error={getFieldError(field)} />}
               </form.AppField>
               <form.AppField name="nama_aktivitas_en">
                  {(field) => <field.Input col="5" label="Nama Aktivitas (EN)" error={getFieldError(field)} />}
               </form.AppField>
            </div>
            <div className="row">
               <form.AppField
                  name="id_tingkat_prestasi"
                  validators={{
                     onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsTingkatPrestasi))(String(value)),
                  }}
               >
                  {(field) => (
                     <field.Select col="2" label="Tingkat Prestasi" error={getFieldError(field)} options={optionsTingkatPrestasi} />
                  )}
               </form.AppField>
               <form.AppField
                  name="id_peringkat_aktivitas"
                  validators={{
                     onChange: ({ value }) => composeValidators((val) => notInList(val, optionsPeringkat))(String(value)),
                  }}
               >
                  {(field) => <field.Select col="2" label="Peringkat" error={getFieldError(field)} options={optionsPeringkat} />}
               </form.AppField>
               <form.AppField
                  name="jenis_kegiatan"
                  validators={{
                     onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisKegiatan))(String(value)),
                  }}
               >
                  {(field) => <field.Select col="2" label="Jenis Kegiatan" error={getFieldError(field)} options={optionsJenisKegiatan} />}
               </form.AppField>
               <form.AppField name="jabatan">
                  {(field) => <field.Input col="3" label="Jabatan" error={getFieldError(field)} />}
               </form.AppField>
               <form.AppField name="lokasi_aktivitas">
                  {(field) => <field.Input col="3" label="Lokasi Aktivitas" error={getFieldError(field)} />}
               </form.AppField>
            </div>
            <div className="row">
               <form.AppField
                  name="penyelenggara"
                  validators={{
                     onChange: ({ value }) => composeValidators(required)(String(value)),
                  }}
               >
                  {(field) => <field.Input col="4" label="Penyelenggara" error={getFieldError(field)} />}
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
                  name="id_jenis_dokumen_pendukung"
                  validators={{
                     onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisDokumen))(String(value)),
                  }}
               >
                  {(field) => (
                     <field.Select col="2" label="Jenis Dok. Pendukung" error={getFieldError(field)} options={optionsJenisDokumen} />
                  )}
               </form.AppField>
               <form.AppField name="nomor_sk">
                  {(field) => <field.Input col="2" label="Nomor SK" error={getFieldError(field)} />}
               </form.AppField>
            </div>
            <div className="row">
               <form.AppField name="tanggal_sk">
                  {(field) => <field.DatePicker col="2" label="Tanggal SK" error={getFieldError(field)} />}
               </form.AppField>
               <form.AppField
                  name="nama_dokumen_pendukung"
                  validators={{
                     onChange: ({ value }) => composeValidators(required)(String(value)),
                  }}
               >
                  {(field) => <field.Input type="file" col="2" label="Dokumen Pendukung" error={getFieldError(field)} />}
               </form.AppField>
               <form.AppField
                  name="tanggal_pengajuan"
                  validators={{
                     onChange: ({ value }) => composeValidators(required)(String(value)),
                  }}
               >
                  {(field) => <field.DatePicker col="2" label="Tanggal Pengajuan" error={getFieldError(field)} />}
               </form.AppField>
               <form.AppField name="valid">
                  {(field) => <field.Select col="2" label="Valid" error={getFieldError(field)} options={optionsValid} />}
               </form.AppField>
               <form.AppField name="tampil_di_skpi">
                  {(field) => <field.Select col="2" label="Tampil di SKPI" error={getFieldError(field)} options={optionsIyaTidak} />}
               </form.AppField>
            </div>
            <div className="row">
               <form.AppField name="keterangan">
                  {(field) => <field.Input col="12" label="Keterangan" error={getFieldError(field)} />}
               </form.AppField>
            </div>
         </FieldGroup>
      );
   },
});
