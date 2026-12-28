import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, maxLength, notInList, required } from "@/hooks/validation-schema";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect, useRef } from "react";
import { useFormOptions } from "../../../component/use-form-options";
import { exactDigits, keluargaEndpoint, notAfterToday, type OptionItem } from "../../../utils";
import {
   KELUARGA_FORM_ID,
   keluargaRefetchQuery,
   labelJenisKeluarga,
   useKeluarga,
   type AnggotaKeluarga,
   type JenisKeluarga,
   type KeluargaFormValues,
   gabungKebutuhanKhusus,
   toggleKebutuhanKhusus,
   uraiKebutuhanKhusus,
} from "./use-keluarga";

export type KeluargaFormProps = {
   idPendaftar: string;
   jenis: JenisKeluarga;
   /** Dipanggil setelah simpan berhasil, untuk menutup form. */
   onSuccess: () => void;
   onPendingChange: (isPending: boolean) => void;
};

const defaultValues: KeluargaFormValues = {
   nik: "",
   nama: "",
   tanggal_lahir: "",
   id_pendidikan: "",
   id_pekerjaan: "",
   id_penghasilan: "",
   id_kebutuhan_khusus: [],
};

const toText = (value?: string | number | null) => (value == null ? "" : String(value));

const toFormValues = (data: AnggotaKeluarga): KeluargaFormValues => ({
   nik: toText(data.nik),
   nama: data.nama,
   tanggal_lahir: data.tanggal_lahir ? data.tanggal_lahir.slice(0, 10) : "",
   id_pendidikan: toText(data.id_pendidikan),
   id_pekerjaan: toText(data.id_pekerjaan),
   id_penghasilan: toText(data.id_penghasilan),
   id_kebutuhan_khusus: uraiKebutuhanKhusus(data.id_kebutuhan_khusus).map(String),
});

const idOrNull = (value: string) => (value === "" ? null : Number(value));

/** Wali tidak punya NIK dan kebutuhan khusus; kolom kosong dikirim `null`, kebutuhan khusus kosong dikirim `0`. */
const toPayload = (jenis: JenisKeluarga, value: KeluargaFormValues) => {
   const umum = {
      nama: value.nama.trim(),
      id_pendidikan: idOrNull(value.id_pendidikan),
      id_pekerjaan: idOrNull(value.id_pekerjaan),
      id_penghasilan: idOrNull(value.id_penghasilan),
   };

   if (jenis === "wali") return { ...umum, tanggal_lahir: value.tanggal_lahir || null };

   return {
      ...umum,
      tanggal_lahir: value.tanggal_lahir,
      nik: value.nik.trim() || null,
      id_kebutuhan_khusus: gabungKebutuhanKhusus(value.id_kebutuhan_khusus),
   };
};

/** Validasi pilihan referensi; `wajib` menambahkan cek kosong. */
const pilihan = (options: OptionItem[], wajib: boolean) => (value: string) =>
   wajib ? composeValidators(required, (val) => notInList(val, options))(value) : value === "" ? undefined : notInList(value, options);

/** Kolom wajib mengikuti tabel: ayah dan ibu (nama, tanggal lahir, pendidikan, pekerjaan, penghasilan), wali (nama). */
const KOLOM_WAJIB: Record<JenisKeluarga, (keyof KeluargaFormValues)[]> = {
   ayah: ["nama", "tanggal_lahir", "id_pendidikan", "id_pekerjaan", "id_penghasilan"],
   ibu: ["nama", "tanggal_lahir", "id_pendidikan", "id_pekerjaan", "id_penghasilan"],
   wali: ["nama"],
};

/** Isi atau ubah data ayah, ibu, atau wali pendaftar (satu data per pendaftar, disimpan dengan upsert). */
export default function KeluargaForm({ idPendaftar, jenis, onSuccess, onPendingChange }: Readonly<KeluargaFormProps>) {
   const label = labelJenisKeluarga(jenis);
   const isOrangTua = jenis !== "wali";
   const wajib = (name: keyof KeluargaFormValues) => KOLOM_WAJIB[jenis].includes(name);

   const { content, isLoading: isLoadingData } = useKeluarga(idPendaftar);
   const tersimpan = content?.[jenis] ?? null;

   const { isLoading: isLoadingOptions, keluargaOptions } = useFormOptions();
   const { optionsJenjangPend, optionsPekerjaan, optionsPenghasilan, optionsKebutuhanKhusus } = keluargaOptions;

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => onSubmit(toPayload(jenis, value)),
   });

   // PUT `/keluarga/{jenis}/:id_pendaftar`: dibuat bila belum ada, diperbarui bila sudah ada.
   const { onSubmit, isPending } = useSubmitData({
      id: idPendaftar,
      form,
      endpoint: `${keluargaEndpoint}/${jenis}`,
      refetchQuery: keluargaRefetchQuery(idPendaftar),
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

   // Isi form dari data tersimpan sekali saja agar isian pengguna tidak tertimpa refetch.
   const isFilled = useRef(false);
   useEffect(() => {
      if (isFilled.current || isLoadingData || !tersimpan) return;

      form.reset(toFormValues(tersimpan), { keepDefaultValues: true });
      isFilled.current = true;
   }, [form, isLoadingData, tersimpan]);

   return (
      <Skeleton loading={isLoadingData || isLoadingOptions} name="pendaftar_detail_keluarga_forms">
         <form
            id={KELUARGA_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>
                     {tersimpan ? "Ubah" : "Isi"} Data {label}
                  </FieldLegend>
                  <FieldDescription>
                     {isOrangTua
                        ? `Data ${label.toLowerCase()} kandung pendaftar. Kolom bertanda * wajib diisi.`
                        : "Diisi bila pendaftar diasuh oleh selain orang tua. Kolom bertanda * wajib diisi."}
                  </FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  <div className="row gap-y-3">
                     {isOrangTua && (
                        <form.AppField name="nik" validators={{ onChange: ({ value }) => exactDigits(16)(String(value).trim()) }}>
                           {(field) => (
                              <field.Input label="NIK" col="4" maxLength={16} placeholder="16 digit" error={getFieldError(field)} />
                           )}
                        </form.AppField>
                     )}
                     <form.AppField
                        name="nama"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => maxLength(val, 100))(String(value).trim()),
                        }}
                     >
                        {(field) => (
                           <field.Input label={`Nama ${label}`} col={isOrangTua ? "5" : "8"} required error={getFieldError(field)} />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="tanggal_lahir"
                        validators={{
                           onChange: ({ value }) =>
                              wajib("tanggal_lahir")
                                 ? composeValidators(required, notAfterToday)(String(value))
                                 : notAfterToday(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.DatePicker
                              label="Tanggal Lahir"
                              col={isOrangTua ? "3" : "4"}
                              required={wajib("tanggal_lahir")}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                  </div>
                  <div className="row gap-y-3">
                     <form.AppField
                        name="id_pendidikan"
                        validators={{ onChange: ({ value }) => pilihan(optionsJenjangPend, wajib("id_pendidikan"))(String(value)) }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Pendidikan"
                              col="4"
                              required={wajib("id_pendidikan")}
                              placeholder="Pilih pendidikan"
                              options={optionsJenjangPend}
                              isLoading={isLoadingOptions}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="id_pekerjaan"
                        validators={{ onChange: ({ value }) => pilihan(optionsPekerjaan, wajib("id_pekerjaan"))(String(value)) }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Pekerjaan"
                              col="4"
                              required={wajib("id_pekerjaan")}
                              placeholder="Pilih pekerjaan"
                              options={optionsPekerjaan}
                              isLoading={isLoadingOptions}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="id_penghasilan"
                        validators={{ onChange: ({ value }) => pilihan(optionsPenghasilan, wajib("id_penghasilan"))(String(value)) }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Penghasilan"
                              col="4"
                              required={wajib("id_penghasilan")}
                              placeholder="Pilih penghasilan"
                              options={optionsPenghasilan}
                              isLoading={isLoadingOptions}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                  </div>
                  {isOrangTua && (
                     <form.AppField
                        name="id_kebutuhan_khusus"
                        validators={{
                           onChange: ({ value }) =>
                              value.every((id) => optionsKebutuhanKhusus.some((item) => item.value === id))
                                 ? undefined
                                 : "Jenis kebutuhan khusus tidak valid.",
                        }}
                     >
                        {(field) => {
                           const error = getFieldError(field);
                           const labelId = `${field.name}-label`;
                           const selected = new Set(field.state.value);

                           return (
                              <div className="row">
                                 <Field className="col-12" data-invalid={!!error}>
                                    <FieldContent>
                                       <FieldLabel id={labelId}>Kebutuhan Khusus</FieldLabel>
                                       <FieldDescription>
                                          Kosongkan bila tidak ada. Tingkat ringan dan sedang untuk jenis yang sama tidak bisa dipilih
                                          bersamaan.
                                       </FieldDescription>
                                       <div
                                          role="group"
                                          aria-labelledby={labelId}
                                          className="grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3"
                                       >
                                          {optionsKebutuhanKhusus.map((item) => {
                                             const itemId = `${jenis}-${field.name}-${item.value}`;

                                             return (
                                                <Field key={item.value} orientation="horizontal" className="w-auto">
                                                   <Checkbox
                                                      id={itemId}
                                                      checked={selected.has(item.value)}
                                                      onCheckedChange={(checked) =>
                                                         field.handleChange(
                                                            toggleKebutuhanKhusus(field.state.value, item.value, checked === true),
                                                         )
                                                      }
                                                      onBlur={field.handleBlur}
                                                      aria-invalid={!!error}
                                                   />
                                                   <FieldLabel htmlFor={itemId} className="cursor-pointer font-normal">
                                                      {item.label}
                                                   </FieldLabel>
                                                </Field>
                                             );
                                          })}
                                       </div>
                                       {error && <FieldError>{error}</FieldError>}
                                    </FieldContent>
                                 </Field>
                              </div>
                           );
                        }}
                     </form.AppField>
                  )}
               </FieldGroup>
            </FieldSet>
         </form>
      </Skeleton>
   );
}
