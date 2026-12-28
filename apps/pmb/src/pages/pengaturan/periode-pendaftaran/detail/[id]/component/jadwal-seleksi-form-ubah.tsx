import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useStore } from "@tanstack/react-form";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect, useMemo } from "react";
import {
   emptyJadwalSeleksiPendaftaran,
   jadwalSeleksiPendaftaranEndpoint,
   toJam,
   type JadwalSeleksiPendaftaranFormValue,
   type JadwalSeleksiPendaftaranRow,
} from "../../../utils";
import { jadwalSeleksiRefetchQuery, useJadwalSeleksi } from "./use-jadwal-seleksi";
import {
   JADWAL_SELEKSI_FORM_ID,
   requiredText,
   useJadwalSeleksiForm,
   validateJamSelesai,
   validateTanggalSelesai,
   type JadwalSeleksiFormProps,
} from "./use-jadwal-seleksi-form";

const toFormValues = (row: JadwalSeleksiPendaftaranRow): JadwalSeleksiPendaftaranFormValue => ({
   id_seleksi_pendaftaran: row.id_seleksi_pendaftaran,
   id_jenis_program_periode_pendaftaran: row.id_jenis_program_periode_pendaftaran,
   // API mengirim tanggal sebagai ISO string; DatePicker memakai `yyyy-MM-dd`.
   tanggal_mulai: row.tanggal_mulai ? String(row.tanggal_mulai).slice(0, 10) : "",
   tanggal_selesai: row.tanggal_selesai ? String(row.tanggal_selesai).slice(0, 10) : "",
   jam_mulai: toJam(row.jam_mulai),
   jam_selesai: toJam(row.jam_selesai),
});

/** Ubah satu jadwal seleksi pada periode pendaftaran. */
export default function JadwalSeleksiFormUbah({
   idPeriodePendaftaran: id,
   idJadwalSeleksi,
   onSuccess,
   onPendingChange,
}: Readonly<JadwalSeleksiFormProps & { idJadwalSeleksi: string }>) {
   const { content: row, isLoading: isLoadingRow } = useGetQueryDetail<JadwalSeleksiPendaftaranRow>({
      endpoint: jadwalSeleksiPendaftaranEndpoint,
      id: idJadwalSeleksi,
   });

   const {
      isLoading: isLoadingOptions,
      optionsSeleksi,
      optionsJenisProgram,
   } = useJadwalSeleksiForm(id);
   // Query sama dengan tab Jadwal Seleksi, jadi diambil dari cache.
   const { results: semuaJadwal, isLoading: isLoadingJadwal } = useJadwalSeleksi(id);

   const form = useAppForm({
      defaultValues: emptyJadwalSeleksiPendaftaran,
      onSubmit: ({ value }) => {
         onSubmit({
            id_periode_pendaftaran: id,
            id_seleksi_pendaftaran: value.id_seleksi_pendaftaran,
            id_jenis_program_periode_pendaftaran: value.id_jenis_program_periode_pendaftaran,
            tanggal_mulai: value.tanggal_mulai,
            tanggal_selesai: value.tanggal_selesai,
            jam_mulai: value.jam_mulai,
            jam_selesai: value.jam_selesai,
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      id: idJadwalSeleksi,
      form,
      endpoint: jadwalSeleksiPendaftaranEndpoint,
      refetchQuery: jadwalSeleksiRefetchQuery,
      redirect: false,
      onSuccessCallback: ({ success }) => {
         if (success) onSuccess();
      },
   });

   // Tombol Simpan ada di header kartu detail, jadi status menyimpan diteruskan ke induk.
   useEffect(() => {
      onPendingChange(isPending);
      return () => onPendingChange(false);
   }, [isPending, onPendingChange]);

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   useEffect(() => {
      if (isLoadingRow || !row?.id) return;
      form.reset(toFormValues(row), { keepDefaultValues: true });
   }, [row, form, isLoadingRow]);

   const idSeleksiTerpilih = useStore(form.store, (state) => state.values.id_seleksi_pendaftaran);
   const idJenisProgramTerpilih = useStore(form.store, (state) => state.values.id_jenis_program_periode_pendaftaran);

   // Tahapan yang sudah punya jadwal lain untuk jenis program terpilih disembunyikan; tahapan terpilih tetap ditampilkan.
   const optionsSeleksiTersedia = useMemo(() => {
      const dipakai = new Set(
         semuaJadwal
            .filter((item) => item.id !== idJadwalSeleksi && item.id_jenis_program_periode_pendaftaran === idJenisProgramTerpilih)
            .map((item) => item.id_seleksi_pendaftaran),
      );
      return optionsSeleksi.filter((item) => item.value === idSeleksiTerpilih || !dipakai.has(item.value));
   }, [semuaJadwal, idJadwalSeleksi, optionsSeleksi, idSeleksiTerpilih, idJenisProgramTerpilih]);

   return (
      <Skeleton
         loading={isLoadingRow || isLoadingOptions || isLoadingJadwal}
         name="pengaturan_periode_pendaftaran_detail_jadwal_seleksi_forms"
      >
         <form
            id={JADWAL_SELEKSI_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Ubah Jadwal Seleksi</FieldLegend>
                  <FieldDescription>
                     Atur tahapan, jenis program, waktu, dan ruang pelaksanaan. Kolom bertanda * wajib diisi.
                  </FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  <div className="row gap-y-3">
                     <form.AppField name="id_seleksi_pendaftaran" validators={{ onChange: ({ value }) => requiredText(value) }}>
                        {(field) => (
                           <field.Combobox
                              label="Tahapan Seleksi"
                              col="6"
                              required
                              placeholder="Pilih tahapan seleksi"
                              options={optionsSeleksiTersedia}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="id_jenis_program_periode_pendaftaran"
                        validators={{ onChange: ({ value }) => requiredText(value) }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Jenis Program"
                              col="6"
                              required
                              placeholder="Pilih jenis program"
                              options={optionsJenisProgram}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField name="tanggal_mulai" validators={{ onChange: ({ value }) => requiredText(value) }}>
                        {(field) => <field.DatePicker label="Tanggal Mulai" col="3" required error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="tanggal_selesai"
                        validators={{
                           onChangeListenTo: ["tanggal_mulai"],
                           onChange: ({ value, fieldApi }) => validateTanggalSelesai(value, fieldApi.form.getFieldValue("tanggal_mulai")),
                        }}
                     >
                        {(field) => <field.DatePicker label="Tanggal Selesai" col="3" required error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField name="jam_mulai" validators={{ onChange: ({ value }) => requiredText(value) }}>
                        {(field) => <field.Input label="Jam Mulai" col="3" type="time" required error={getFieldError(field)} />}
                     </form.AppField>
                     <form.AppField
                        name="jam_selesai"
                        validators={{
                           onChangeListenTo: ["jam_mulai", "tanggal_mulai", "tanggal_selesai"],
                           onChange: ({ value, fieldApi }) => {
                              const { getFieldValue } = fieldApi.form;
                              return validateJamSelesai(
                                 value,
                                 getFieldValue("jam_mulai"),
                                 getFieldValue("tanggal_mulai") === getFieldValue("tanggal_selesai"),
                              );
                           },
                        }}
                     >
                        {(field) => <field.Input label="Jam Selesai" col="3" type="time" required error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </form>
      </Skeleton>
   );
}
