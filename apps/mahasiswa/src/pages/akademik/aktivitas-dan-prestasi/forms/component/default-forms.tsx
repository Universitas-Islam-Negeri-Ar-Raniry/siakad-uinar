import { FormSection } from "@/components/section-panel";
import { withForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { jenis_kegiatan_aktivitas } from "@/lib/types/jenis_kegiatan_aktivitas";
import { enumToLabel, joinNullable, useSelectOptions } from "@/lib/utils";
import { Award, ClipboardList, FileText } from "lucide-react";
import { useMemo } from "react";
import { defaultValues, isSafeUrl, type ContentOptions } from "../../utils";

/** Sama dengan batas di server (lib/upload.ts dan limit multipart 10MB). */
const MAX_UKURAN_DOKUMEN = 10 * 1024 * 1024;
const EKSTENSI_DOKUMEN = ["pdf", "doc", "docx", "xls", "xlsx", "jpg", "jpeg", "png"];

const tanggalSelesaiValid = (tanggalMulai: string, tanggalSelesai: string) => {
   if (tanggalMulai && tanggalSelesai && tanggalSelesai < tanggalMulai) {
      return "Tanggal selesai tidak boleh sebelum tanggal mulai.";
   }

   return undefined;
};

/**
 * Berisi File saat mahasiswa memilih berkas; selain itu (nama berkas lama atau null) dokumen hanya
 * wajib bila belum ada dokumen tersimpan. Pemeriksaan tipe di sini hanya untuk umpan balik cepat;
 * server tetap memeriksa isi berkas.
 */
const validateDokumen = (value: unknown, adaDokumenLama: boolean) => {
   if (value instanceof File) {
      const ekstensi = value.name.split(".").pop()?.toLowerCase() ?? "";

      if (!EKSTENSI_DOKUMEN.includes(ekstensi)) {
         return "Hanya dokumen PDF, Word, Excel, JPG, dan PNG yang diperbolehkan.";
      }

      if (value.size > MAX_UKURAN_DOKUMEN) {
         return "Ukuran dokumen maksimal 10MB.";
      }

      return undefined;
   }

   return adaDokumenLama ? undefined : "Dokumen pendukung wajib diunggah.";
};

export const DefaultForms = withForm({
   defaultValues,
   props: {
      contentOptions: {} as ContentOptions,
      dokumenSaatIni: null as { nama?: string; link?: string } | null,
   },
   render: function Render({ form, contentOptions, dokumenSaatIni }) {
      const kelompokAktivitas = useMemo(
         () =>
            (contentOptions?.kelompok_aktivitas_mahasiswa ?? []).map((item) => ({
               id: item.id,
               nama: joinNullable(item.jenis_aktivitas_mahasiswa?.nama, item.nama),
            })),
         [contentOptions?.kelompok_aktivitas_mahasiswa],
      );

      const optionsKelompokAktivitas = useSelectOptions(kelompokAktivitas, "id", "nama");
      const optionsPeriode = useSelectOptions(contentOptions?.periode ?? [], "id_periode", "nama");
      const optionsTingkatPrestasi = useSelectOptions(contentOptions?.tingkat_prestasi ?? [], "id", "nama");
      const optionsPeringkat = useSelectOptions(contentOptions?.peringkat_aktivitas ?? [], "id", "nama");
      const optionsJenisDokumen = useSelectOptions(contentOptions?.jenis_dokumen_pendukung ?? [], "id", "nama");
      const optionsJenisKegiatan = useSelectOptions(
         Object.keys(jenis_kegiatan_aktivitas).map((item) => ({
            value: item,
            label: enumToLabel(item),
         })),
         "value",
         "label",
      );

      return (
         <div className="space-y-4">
            <FormSection
               icon={ClipboardList}
               title="Data Aktivitas"
               description="Kelompok, periode, jenis, dan nama aktivitas yang diikuti."
            >
               <div className="row">
                  <form.AppField
                     name="id_kelompok_aktivitas_mahasiswa"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) => notInList(val, optionsKelompokAktivitas))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Combobox
                           label="Jenis & Kelompok Aktivitas"
                           col="7"
                           error={getFieldError(field)}
                           options={optionsKelompokAktivitas}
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
                     {(field) => <field.Combobox label="Periode" col="2" error={getFieldError(field)} options={optionsPeriode} required />}
                  </form.AppField>
                  <form.AppField
                     name="jenis_kegiatan"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisKegiatan))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select label="Jenis Kegiatan" col="3" error={getFieldError(field)} options={optionsJenisKegiatan} required />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="nama_aktivitas"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Nama Aktivitas" col="6" error={getFieldError(field)} required />}
                  </form.AppField>
                  <form.AppField name="nama_aktivitas_en">
                     {(field) => <field.Input label="Nama Aktivitas (Inggris)" col="6" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FormSection>
            <FormSection
               icon={Award}
               title="Prestasi & Pelaksanaan"
               description="Tingkat, peringkat, peran, penyelenggara, dan jadwal aktivitas."
            >
               <div className="row">
                  <form.AppField
                     name="id_tingkat_prestasi"
                     validators={{
                        onChange: ({ value }) =>
                           composeValidators(required, (val) => notInList(val, optionsTingkatPrestasi))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select
                           label="Tingkat Prestasi"
                           col="3"
                           error={getFieldError(field)}
                           options={optionsTingkatPrestasi}
                           required
                        />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="id_peringkat_aktivitas"
                     validators={{
                        onChange: ({ value }) => composeValidators((val) => notInList(val, optionsPeringkat))(String(value)),
                     }}
                  >
                     {(field) => <field.Select label="Peringkat" col="3" error={getFieldError(field)} options={optionsPeringkat} />}
                  </form.AppField>
                  <form.AppField name="jabatan">
                     {(field) => <field.Input label="Jabatan / Peran" col="6" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="penyelenggara"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input label="Penyelenggara" col="6" error={getFieldError(field)} required />}
                  </form.AppField>
                  <form.AppField name="lokasi_aktivitas">
                     {(field) => <field.Input label="Lokasi Aktivitas" col="6" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="tanggal_mulai"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker label="Tanggal Mulai" col="3" error={getFieldError(field)} required />}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_selesai"
                     validators={{
                        onChangeListenTo: ["tanggal_mulai"],
                        onChange: ({ value, fieldApi }) =>
                           composeValidators(required, (val) => tanggalSelesaiValid(fieldApi.form.getFieldValue("tanggal_mulai"), val))(
                              String(value),
                           ),
                     }}
                  >
                     {(field) => <field.DatePicker label="Tanggal Selesai" col="3" error={getFieldError(field)} required />}
                  </form.AppField>
               </div>
            </FormSection>
            <FormSection icon={FileText} title="Dokumen Pendukung" description="Bukti aktivitas berupa sertifikat, SK, atau surat tugas.">
               <div className="row">
                  <form.AppField
                     name="id_jenis_dokumen_pendukung"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenisDokumen))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select label="Jenis Dokumen" col="4" error={getFieldError(field)} options={optionsJenisDokumen} required />
                     )}
                  </form.AppField>
                  <form.AppField name="nomor_sk">
                     {(field) => <field.Input label="Nomor SK" col="4" error={getFieldError(field)} />}
                  </form.AppField>
                  <form.AppField name="tanggal_sk">
                     {(field) => <field.DatePicker label="Tanggal SK" col="4" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="nama_dokumen_pendukung"
                     validators={{
                        onChange: ({ value }) => validateDokumen(value, Boolean(dokumenSaatIni?.link)),
                     }}
                  >
                     {(field) => (
                        <field.Input
                           type="file"
                           label={dokumenSaatIni?.link ? "Ganti Dokumen Pendukung" : "Dokumen Pendukung"}
                           col="6"
                           error={getFieldError(field)}
                           required={!dokumenSaatIni?.link}
                        />
                     )}
                  </form.AppField>
               </div>
               {isSafeUrl(dokumenSaatIni?.link) && (
                  <p className="text-muted-foreground text-sm">
                     Dokumen saat ini:{" "}
                     <a
                        href={dokumenSaatIni.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary underline underline-offset-4"
                     >
                        {dokumenSaatIni.nama || "Lihat dokumen"}
                     </a>
                     . Kosongkan pilihan berkas bila tidak ingin mengganti.
                  </p>
               )}
            </FormSection>
         </div>
      );
   },
});
