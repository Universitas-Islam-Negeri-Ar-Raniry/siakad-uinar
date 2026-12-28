import { Button } from "@/components/ui/button";
import { FieldDescription, FieldError, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { useStore } from "@tanstack/react-form";
import { Skeleton } from "boneyard-js/react";
import { Copy, Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo } from "react";
import { emptyJadwalSeleksiPendaftaran, jadwalSeleksiPendaftaranEndpoint, type JadwalSeleksiPendaftaranFormValue } from "../../../utils";
import { jadwalSeleksiRefetchQuery, useJadwalSeleksi } from "./use-jadwal-seleksi";
import {
   JADWAL_SELEKSI_FORM_ID,
   requiredText,
   useJadwalSeleksiForm,
   validateJamSelesai,
   validateTanggalSelesai,
   type JadwalSeleksiFormProps,
} from "./use-jadwal-seleksi-form";

type JadwalItem = JadwalSeleksiPendaftaranFormValue;

const emptyItem: JadwalItem = {
   id_seleksi_pendaftaran: emptyJadwalSeleksiPendaftaran.id_seleksi_pendaftaran,
   id_jenis_program_periode_pendaftaran: emptyJadwalSeleksiPendaftaran.id_jenis_program_periode_pendaftaran,
   tanggal_mulai: emptyJadwalSeleksiPendaftaran.tanggal_mulai,
   tanggal_selesai: emptyJadwalSeleksiPendaftaran.tanggal_selesai,
   jam_mulai: emptyJadwalSeleksiPendaftaran.jam_mulai,
   jam_selesai: emptyJadwalSeleksiPendaftaran.jam_selesai,
};

type FormValues = { jadwal: JadwalItem[] };

const defaultValues: FormValues = { jadwal: [emptyItem] };

/**
 * Tambah beberapa jadwal seleksi sekaligus. Satu baris = satu sesi tahapan seleksi untuk satu jenis program;
 * "Salin" menduplikasi baris tanpa jenis program, karena tiap tahapan hanya boleh dijadwalkan sekali per jenis program,
 * agar jadwal tahapan yang sama untuk jenis program lain cepat diisi. Ruang diatur di halaman Ruang & Peserta.
 */
export default function JadwalSeleksiFormTambah({
   idPeriodePendaftaran: id,
   onSuccess,
   onPendingChange,
}: Readonly<JadwalSeleksiFormProps>) {
   const {
      isLoading: isLoadingOptions,
      optionsSeleksi,
      optionsJenisProgram,
   } = useJadwalSeleksiForm(id);
   // Query sama dengan tab Jadwal Seleksi, jadi diambil dari cache.
   const { results: semuaJadwal, isLoading: isLoadingJadwal } = useJadwalSeleksi(id);
   const isLoading = isLoadingOptions || isLoadingJadwal;

   // Pasangan tahapan|jenis program yang sudah punya jadwal tersimpan.
   const terjadwal = useMemo(
      () => new Set(semuaJadwal.map((item) => `${item.id_seleksi_pendaftaran}|${item.id_jenis_program_periode_pendaftaran}`)),
      [semuaJadwal],
   );

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => {
         onSubmit({
            id_periode_pendaftaran: id,
            jadwal: value.jadwal.map((item) => ({
               id_seleksi_pendaftaran: item.id_seleksi_pendaftaran,
               id_jenis_program_periode_pendaftaran: item.id_jenis_program_periode_pendaftaran,
               tanggal_mulai: item.tanggal_mulai,
               tanggal_selesai: item.tanggal_selesai,
               jam_mulai: item.jam_mulai,
               jam_selesai: item.jam_selesai,
            })),
         });
      },
   });

   const { onSubmit, isPending } = useSubmitData({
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

   // Field array hanya re-render saat jumlah baris berubah, jadi pilihan tahapan tiap baris dipantau langsung dari store
   // (digabung jadi string agar komponen tidak re-render pada perubahan field lain).
   const kunciPerBaris = useStore(form.store, (state) =>
      state.values.jadwal.map((item) => `${item.id_seleksi_pendaftaran}|${item.id_jenis_program_periode_pendaftaran}`).join(","),
   ).split(",");

   const belumAdaSeleksi = !isLoading && optionsSeleksi.length === 0;
   const belumAdaJenisProgram = !isLoading && optionsJenisProgram.length === 0;
   const semuaSeleksiTerjadwal =
      !isLoading && !belumAdaSeleksi && !belumAdaJenisProgram && terjadwal.size >= optionsSeleksi.length * optionsJenisProgram.length;

   return (
      <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_jadwal_seleksi_forms">
         <form
            id={JADWAL_SELEKSI_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>Tambah Jadwal Seleksi</FieldLegend>
                  <FieldDescription>
                     Satu baris adalah satu sesi tahapan seleksi untuk satu jenis program. Semua baris disimpan sekaligus. Kolom bertanda *
                     wajib diisi.
                  </FieldDescription>
                  {(belumAdaSeleksi || belumAdaJenisProgram || semuaSeleksiTerjadwal) && (
                     <FieldError>
                        {belumAdaSeleksi ? "Tambahkan tahapan seleksi di tab Seleksi Pendaftaran terlebih dahulu." : null}
                        {semuaSeleksiTerjadwal ? "Semua tahapan seleksi sudah punya jadwal untuk setiap jenis program." : null}{" "}
                        {belumAdaJenisProgram ? "Tambahkan jenis program di tab Jenis Program terlebih dahulu." : null}
                     </FieldError>
                  )}
               </div>
               <form.Field
                  name="jadwal"
                  mode="array"
                  validators={{ onChange: ({ value }) => (value.length > 0 ? undefined : "Tambahkan minimal satu jadwal.") }}
               >
                  {(arrayField) => (
                     <div className="space-y-3">
                        {arrayField.state.value.map((_, index) => (
                           <div key={index} className="space-y-3 rounded-md border p-3">
                              <div className="flex items-center justify-between gap-2">
                                 <span className="text-sm font-medium">Jadwal {index + 1}</span>
                                 <div className="flex gap-1">
                                    <Button
                                       type="button"
                                       variant="outline"
                                       size="sm"
                                       onClick={() =>
                                          arrayField.insertValue(index + 1, {
                                             ...form.getFieldValue(`jadwal[${index}]`),
                                             id_jenis_program_periode_pendaftaran: emptyItem.id_jenis_program_periode_pendaftaran,
                                          })
                                       }
                                    >
                                       <Copy /> Salin
                                    </Button>
                                    <Button
                                       type="button"
                                       variant="outline"
                                       size="sm"
                                       disabled={arrayField.state.value.length === 1}
                                       onClick={() => void arrayField.removeValue(index)}
                                       aria-label={`Hapus jadwal ${index + 1}`}
                                    >
                                       <Trash2 />
                                    </Button>
                                 </div>
                              </div>
                              <div className="row gap-y-3">
                                 <form.AppField
                                    name={`jadwal[${index}].id_seleksi_pendaftaran`}
                                    validators={{ onChange: ({ value }) => requiredText(value) }}
                                 >
                                    {(field) => (
                                       <field.Combobox
                                          label="Tahapan Seleksi"
                                          col="4"
                                          required
                                          placeholder="Pilih tahapan seleksi"
                                          options={optionsSeleksi.filter((option) => {
                                             if (option.value === field.state.value) return true;
                                             // Tahapan tersaring per jenis program baris ini: tersimpan atau dipakai baris lain.
                                             const idJenisProgram = kunciPerBaris[index]?.split("|")[1] ?? "";
                                             const kunci = `${option.value}|${idJenisProgram}`;
                                             return !idJenisProgram || (!terjadwal.has(kunci) && !kunciPerBaris.some((k, i) => i !== index && k === kunci));
                                          })}
                                          error={getFieldError(field)}
                                       />
                                    )}
                                 </form.AppField>
                                 <form.AppField
                                    name={`jadwal[${index}].id_jenis_program_periode_pendaftaran`}
                                    validators={{ onChange: ({ value }) => requiredText(value) }}
                                 >
                                    {(field) => (
                                       <field.Combobox
                                          label="Jenis Program"
                                          col="4"
                                          required
                                          placeholder="Pilih jenis program"
                                          options={optionsJenisProgram}
                                          error={getFieldError(field)}
                                       />
                                    )}
                                 </form.AppField>
                                 <form.AppField
                                    name={`jadwal[${index}].tanggal_mulai`}
                                    validators={{ onChange: ({ value }) => requiredText(value) }}
                                 >
                                    {(field) => <field.DatePicker label="Tanggal Mulai" col="3" required error={getFieldError(field)} />}
                                 </form.AppField>
                                 <form.AppField
                                    name={`jadwal[${index}].tanggal_selesai`}
                                    validators={{
                                       onChangeListenTo: [`jadwal[${index}].tanggal_mulai`],
                                       onChange: ({ value, fieldApi }) =>
                                          validateTanggalSelesai(value, fieldApi.form.getFieldValue(`jadwal[${index}].tanggal_mulai`)),
                                    }}
                                 >
                                    {(field) => <field.DatePicker label="Tanggal Selesai" col="3" required error={getFieldError(field)} />}
                                 </form.AppField>
                                 <form.AppField
                                    name={`jadwal[${index}].jam_mulai`}
                                    validators={{ onChange: ({ value }) => requiredText(value) }}
                                 >
                                    {(field) => <field.Input label="Jam Mulai" col="3" type="time" required error={getFieldError(field)} />}
                                 </form.AppField>
                                 <form.AppField
                                    name={`jadwal[${index}].jam_selesai`}
                                    validators={{
                                       onChangeListenTo: [
                                          `jadwal[${index}].jam_mulai`,
                                          `jadwal[${index}].tanggal_mulai`,
                                          `jadwal[${index}].tanggal_selesai`,
                                       ],
                                       onChange: ({ value, fieldApi }) => {
                                          const item = fieldApi.form.getFieldValue(`jadwal[${index}]`);
                                          return validateJamSelesai(value, item.jam_mulai, item.tanggal_mulai === item.tanggal_selesai);
                                       },
                                    }}
                                 >
                                    {(field) => (
                                       <field.Input label="Jam Selesai" col="3" type="time" required error={getFieldError(field)} />
                                    )}
                                 </form.AppField>
                              </div>
                           </div>
                        ))}
                        <Button type="button" variant="outline" size="sm" onClick={() => arrayField.pushValue({ ...emptyItem })}>
                           <Plus /> Tambah Baris
                        </Button>
                        {getFieldError(arrayField) && <FieldError>{getFieldError(arrayField)}</FieldError>}
                     </div>
                  )}
               </form.Field>
            </FieldSet>
         </form>
      </Skeleton>
   );
}
