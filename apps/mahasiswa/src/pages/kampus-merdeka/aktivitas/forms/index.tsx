import CardForms from "@/components/card-forms";
import { FormSection } from "@/components/section-panel";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { program_mbkm } from "@/lib/types/program_mbkm";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { useStore } from "@tanstack/react-form";
import { Skeleton } from "boneyard-js/react";
import { Building2, CalendarRange, ClipboardList } from "lucide-react";
import { useCallback, useEffect, useMemo } from "react";
import { defaultValues, endpoint, transformPayload, type ContentOptions } from "../utils";

const tanggalSelesaiValid = (tanggalMulai: string, tanggalSelesai: string) => {
   if (tanggalMulai && tanggalSelesai && tanggalSelesai < tanggalMulai) {
      return "Tanggal selesai tidak boleh sebelum tanggal mulai.";
   }

   return undefined;
};

export default function Index() {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         const payload = transformPayload(value);
         onSubmit(payload);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      refetchQuery: [[endpoint]],
   });

   const handleSubmit = useCallback(async () => {
      resetServerErrors(form);
      await form.handleSubmit();
   }, [form]);

   const idInstansi = useStore(form.store, (state) => state.values.id_instansi);

   const optionsPeriode = useSelectOptions(contentOptions?.periode ?? [], "id_periode", "nama");

   // API hanya mengirim periode yang sedang aktif, jadi periode itu langsung dipilih.
   const idPeriodeAktif = optionsPeriode[0]?.value;
   useEffect(() => {
      if (idPeriodeAktif && !form.getFieldValue("id_periode")) {
         form.setFieldValue("id_periode", idPeriodeAktif);
      }
   }, [form, idPeriodeAktif]);
   const optionsJenisAktivitas = useSelectOptions(contentOptions?.jenis_aktivitas_mahasiswa ?? [], "id", "nama");
   const optionsProgramMbkm = useSelectOptions(
      Object.keys(program_mbkm).map((item) => ({
         value: item,
         label: enumToLabel(item),
      })),
      "value",
      "label",
   );
   const optionsInstansi = useSelectOptions(contentOptions?.instansi ?? [], "id", "nama");

   const posisiPekerjaan = useMemo(
      () =>
         (contentOptions?.instansi?.find((item) => String(item.id) === idInstansi)?.posisi_pekerjaan_mitra ?? []).map((item) => ({
            id: item.id,
            nama: item.posisi_pekerjaan?.nama,
         })),
      [contentOptions?.instansi, idInstansi],
   );
   const optionsPosisiPekerjaan = useSelectOptions(posisiPekerjaan, "id", "nama");

   return (
      <Skeleton loading={isLoadingOptions} name="kampus_merdeka_aktivitas_forms">
         <CardForms title="Pendaftaran Aktivitas MBKM" endpoint={endpoint} onSaveClick={handleSubmit} isPending={isPending}>
            <div className="space-y-4">
               <FormSection
                  icon={ClipboardList}
                  title="Data Aktivitas"
                  description="Periode, jenis, program, dan judul aktivitas yang diikuti."
               >
                  <div className="row">
                     <form.AppField
                        name="id_periode"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPeriode))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Periode"
                              col="3"
                              error={getFieldError(field)}
                              options={optionsPeriode}
                              disabled
                              required
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="id_jenis_aktivitas_mahasiswa"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) => notInList(val, optionsJenisAktivitas))(String(value)),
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
               </FormSection>
               <FormSection
                  icon={Building2}
                  title="Instansi Tujuan"
                  description="Mitra tempat aktivitas dilaksanakan beserta posisi yang dituju."
               >
                  <div className="row">
                     <form.AppField
                        name="id_instansi"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsInstansi))(String(value)),
                        }}
                        listeners={{
                           // Posisi pekerjaan bergantung pada instansi, sehingga dikosongkan saat instansi berganti.
                           onChange: () => form.setFieldValue("id_posisi_pekerjaan_mitra", ""),
                        }}
                     >
                        {(field) => (
                           <field.Combobox label="Instansi" col="6" error={getFieldError(field)} options={optionsInstansi} required />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="id_posisi_pekerjaan_mitra"
                        validators={{
                           onChange: ({ value }) =>
                              composeValidators(required, (val) => notInList(val, optionsPosisiPekerjaan))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Posisi Pekerjaan"
                              col="6"
                              error={getFieldError(field)}
                              options={optionsPosisiPekerjaan}
                              disabled={!idInstansi}
                              required
                           />
                        )}
                     </form.AppField>
                  </div>
               </FormSection>
               <FormSection
                  icon={CalendarRange}
                  title="Rincian Aktivitas"
                  description="Jadwal pelaksanaan serta gambaran kegiatan dan capaiannya."
               >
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
                  <div className="row">
                     <form.AppField name="deskripsi">
                        {(field) => <field.TextArea label="Deskripsi" col="12" error={getFieldError(field)} />}
                     </form.AppField>
                  </div>
                  <div className="row">
                     <form.AppField name="capaian_dan_materi">
                        {(field) => <field.TinymceEditor label="Capaian dan Materi" col="12" error={getFieldError(field)} height={300} />}
                     </form.AppField>
                  </div>
               </FormSection>
            </div>
         </CardForms>
      </Skeleton>
   );
}
