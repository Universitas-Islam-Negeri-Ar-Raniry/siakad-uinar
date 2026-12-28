import { FieldDescription, FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useAppForm } from "@/hooks/form";
import { useStore } from "@tanstack/react-form";
import { getFieldError } from "@/hooks/get-field-error";
import { resetServerErrors } from "@/hooks/reset-server-errors";
import { useSubmitData } from "@/hooks/use-submit-data";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { Skeleton } from "boneyard-js/react";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { pendidikanEndpoint, useWilayahOptions, type OptionItem } from "../../../utils";
import {
   PENDIDIKAN_FORM_ID,
   isJenjangPerguruanTinggi,
   pendidikanRefetchQuery,
   usePendidikan,
   usePendidikanFormOptions,
   usePerguruanTinggiOptions,
   useProdiPerguruanTinggiOptions,
   useSekolahOptions,
   type PendidikanFormValues,
   type PendidikanPendaftar,
} from "./use-pendidikan";

export type PendidikanFormProps = {
   idPendaftar: string;
   /** Dipanggil setelah simpan berhasil, untuk menutup form. */
   onSuccess: () => void;
   onPendingChange: (isPending: boolean) => void;
};

const defaultValues: PendidikanFormValues = {
   id_jenjang_pend: "",
   id_jenis_institusi: "",
   id_wilayah: "",
   nisn: "",
   tahun_lulus: "",
   id_sekolah: "",
   nama_jurusan: "",
   nilai_un: "",
   id_all_pt: "",
   id_all_prodi: "",
   nim: "",
   ipk: "",
   sks: "",
};

const text = (value: string | number | null | undefined) => (value === null || value === undefined ? "" : String(value));

const toFormValues = (data: PendidikanPendaftar): PendidikanFormValues => ({
   id_jenjang_pend: String(data.id_jenjang_pend),
   id_jenis_institusi: data.id_jenis_institusi,
   id_wilayah: data.id_wilayah,
   nisn: data.nisn,
   tahun_lulus: text(data.tahun_lulus),
   id_sekolah: text(data.id_sekolah),
   nama_jurusan: text(data.nama_jurusan),
   nilai_un: text(data.nilai_un),
   id_all_pt: text(data.id_all_pt),
   id_all_prodi: text(data.id_all_prodi),
   nim: text(data.nim),
   ipk: text(data.ipk),
   sks: text(data.sks),
});

const orNull = (value: string) => value.trim() || null;
const numberOrNull = (value: string) => (value.trim() ? Number(value.replace(",", ".")) : null);

/** Hanya kolom kelompok jenjang terpilih (sekolah atau perguruan tinggi) yang dikirim. */
const toPayload = (value: PendidikanFormValues) => {
   const umum = {
      id_jenjang_pend: Number(value.id_jenjang_pend),
      id_jenis_institusi: value.id_jenis_institusi,
      id_wilayah: value.id_wilayah,
      nisn: value.nisn.trim(),
      tahun_lulus: Number(value.tahun_lulus),
   };

   if (isJenjangPerguruanTinggi(value.id_jenjang_pend)) {
      return {
         ...umum,
         id_all_pt: orNull(value.id_all_pt),
         id_all_prodi: orNull(value.id_all_prodi),
         nim: orNull(value.nim),
         ipk: numberOrNull(value.ipk),
         sks: numberOrNull(value.sks),
      };
   }

   return {
      ...umum,
      id_sekolah: orNull(value.id_sekolah),
      nama_jurusan: orNull(value.nama_jurusan),
      nilai_un: orNull(value.nilai_un),
   };
};

const pilihanWajib = (options: OptionItem[]) => (value: string) => composeValidators(required, (val) => notInList(val, options))(value);

/** NISN kosong (`0000000000`) hanya untuk periode pendaftaran pascasarjana; sama dengan aturan di backend. */
const NISN_KOSONG = "0000000000";
const TINGKAT_BOLEH_NISN_KOSONG = ["S2", "S3"];

const validasiNisn = (value: string, jenjangPeriode?: string) => {
   const nisn = value.trim();
   if (required(nisn)) return required(nisn);
   if (!/^\d{10}$/.test(nisn)) return "NISN harus 10 digit angka.";
   if (nisn === NISN_KOSONG && !TINGKAT_BOLEH_NISN_KOSONG.includes(jenjangPeriode ?? "")) {
      return "NISN 0000000000 hanya boleh untuk periode pendaftaran jenjang S2 dan S3.";
   }
   return undefined;
};

const validasiTahunLulus = (value: string) => {
   const tahunSekarang = new Date().getFullYear();
   if (required(value)) return required(value);
   if (!/^\d{4}$/.test(value.trim())) return "Tahun lulus harus 4 digit angka.";
   const tahun = Number(value);
   if (tahun < 1950 || tahun > tahunSekarang) return `Tahun lulus harus antara 1950 dan ${tahunSekarang}.`;
   return undefined;
};

const validasiIpk = (value: string) => {
   if (!value.trim()) return undefined;
   const ipk = Number(value.replace(",", "."));
   return Number.isNaN(ipk) || ipk < 0 || ipk > 4 ? "IPK harus angka 0 sampai 4." : undefined;
};

const validasiSks = (value: string) => {
   if (!value.trim()) return undefined;
   return /^\d{1,4}$/.test(value.trim()) && Number(value) <= 1000 ? undefined : "SKS harus bilangan bulat 0 sampai 1000.";
};

/** Isi atau ubah pendidikan terakhir pendaftar (satu data per pendaftar, disimpan dengan upsert). */
export default function PendidikanForm({ idPendaftar, onSuccess, onPendingChange }: Readonly<PendidikanFormProps>) {
   const { content, isLoading: isLoadingData } = usePendidikan(idPendaftar);
   const tersimpan = content?.pendidikan ?? null;

   const { content: options, isLoading: isLoadingOptions } = usePendidikanFormOptions(idPendaftar);

   const optionsJenjangPend = useMemo<OptionItem[]>(
      () => (options?.jenjang_pend ?? []).map((item) => ({ value: String(item.id), label: item.nama })),
      [options?.jenjang_pend],
   );

   /** Jenis institusi dikelompokkan per jenjang agar pilihan mengikuti jenjang terpilih. */
   const jenisInstitusiByJenjang = useMemo(() => {
      const grouped: Record<string, OptionItem[]> = {};
      for (const item of options?.jenis_institusi ?? []) {
         (grouped[String(item.id_jenjang_pend)] ??= []).push({ value: item.id, label: item.nama });
      }
      return grouped;
   }, [options?.jenis_institusi]);

   const { optionsWilayah, isLoadingWilayah, setCariWilayah } = useWilayahOptions(tersimpan?.wilayah);
   const sekolah = useSekolahOptions(tersimpan?.sekolah);
   const bolehNisnKosong = TINGKAT_BOLEH_NISN_KOSONG.includes(options?.tingkat_pend?.jenjang ?? "");
   const perguruanTinggi = usePerguruanTinggiOptions(tersimpan?.all_pt);

   const form = useAppForm({
      defaultValues,
      onSubmit: ({ value }) => onSubmit(toPayload(value)),
   });

   // PUT `/pendidikan/:id_pendaftar`: dibuat bila belum ada, diperbarui bila sudah ada.
   const idJenjangPend = useStore(form.store, (state) => state.values.id_jenjang_pend);
   const idAllPt = useStore(form.store, (state) => state.values.id_all_pt);
   const prodi = useProdiPerguruanTinggiOptions(idAllPt);

   const { onSubmit, isPending } = useSubmitData({
      id: idPendaftar,
      form,
      endpoint: pendidikanEndpoint,
      refetchQuery: pendidikanRefetchQuery(idPendaftar),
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
   // Data baru pada periode S2/S3 diisi NISN 0000000000 otomatis; tetap bisa diganti NISN sebenarnya.
   const isFilled = useRef(false);
   useEffect(() => {
      if (isFilled.current || isLoadingData || isLoadingOptions) return;

      if (tersimpan) {
         form.reset(toFormValues(tersimpan), { keepDefaultValues: true });
      } else if (bolehNisnKosong) {
         form.setFieldValue("nisn", NISN_KOSONG);
      }
      isFilled.current = true;
   }, [bolehNisnKosong, form, isLoadingData, isLoadingOptions, tersimpan]);

   return (
      <Skeleton loading={isLoadingData || isLoadingOptions} name="pendaftar_detail_pendidikan_forms">
         <form
            id={PENDIDIKAN_FORM_ID}
            onSubmit={(e) => {
               e.preventDefault();
               void handleSubmit();
            }}
         >
            <FieldSet>
               <div className="space-y-1">
                  <FieldLegend>{tersimpan ? "Ubah" : "Isi"} Data Pendidikan</FieldLegend>
                  <FieldDescription>
                     Jenjang dan asal institusi pendidikan terakhir pendaftar.
                     {options?.tingkat_pend &&
                        ` Pilihan jenjang menyesuaikan periode pendaftaran ${options.tingkat_pend.keterangan ?? options.tingkat_pend.jenjang}.`}{" "}
                     Jenis institusi mengikuti jenjang yang dipilih.
                  </FieldDescription>
               </div>
               <FieldGroup className="gap-3">
                  <div className="row gap-y-3">
                     <form.AppField
                        name="id_jenjang_pend"
                        listeners={{
                           // Jenis institusi milik jenjang sebelumnya tidak berlaku lagi.
                           onChange: () => form.setFieldValue("id_jenis_institusi", ""),
                        }}
                        validators={{ onChange: ({ value }) => pilihanWajib(optionsJenjangPend)(String(value)) }}
                     >
                        {(field) => (
                           <field.Combobox
                              label="Jenjang Pendidikan"
                              col="6"
                              required
                              placeholder="Pilih jenjang pendidikan"
                              options={optionsJenjangPend}
                              isLoading={isLoadingOptions}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.Subscribe selector={(state) => state.values.id_jenjang_pend}>
                        {(idJenjang) => {
                           const optionsJenisInstitusi = jenisInstitusiByJenjang[idJenjang] ?? [];

                           return (
                              <form.AppField
                                 name="id_jenis_institusi"
                                 validators={{ onChange: ({ value }) => pilihanWajib(optionsJenisInstitusi)(String(value)) }}
                              >
                                 {(field) => (
                                    <field.Combobox
                                       label="Jenis Institusi"
                                       col="6"
                                       required
                                       placeholder={idJenjang ? "Pilih jenis institusi" : "Pilih jenjang pendidikan dahulu"}
                                       options={optionsJenisInstitusi}
                                       disabled={!idJenjang}
                                       isLoading={isLoadingOptions}
                                       error={getFieldError(field)}
                                    />
                                 )}
                              </form.AppField>
                           );
                        }}
                     </form.Subscribe>
                  </div>
                  <div className="row gap-y-3">
                     <form.AppField name="id_wilayah" validators={{ onChange: ({ value }) => pilihanWajib(optionsWilayah)(String(value)) }}>
                        {(field) => (
                           <field.Combobox
                              label="Wilayah Institusi"
                              col="6"
                              required
                              placeholder="Ketik minimal 3 huruf nama kecamatan"
                              options={optionsWilayah}
                              isLoading={isLoadingWilayah}
                              onSearch={setCariWilayah}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="nisn"
                        validators={{ onChange: ({ value }) => validasiNisn(String(value), options?.tingkat_pend?.jenjang) }}
                     >
                        {(field) => (
                           <field.Input
                              label="NISN"
                              col="3"
                              required
                              maxLength={10}
                              placeholder={bolehNisnKosong ? "0000000000 bila tidak ada" : "10 digit"}
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                     <form.AppField name="tahun_lulus" validators={{ onChange: ({ value }) => validasiTahunLulus(String(value)) }}>
                        {(field) => (
                           <field.Input
                              label="Tahun Lulus"
                              col="3"
                              required
                              maxLength={4}
                              placeholder="Contoh: 2024"
                              error={getFieldError(field)}
                           />
                        )}
                     </form.AppField>
                  </div>
                  {isJenjangPerguruanTinggi(idJenjangPend) ? (
                     <div className="row gap-y-3">
                        <form.AppField
                           name="id_all_pt"
                           listeners={{
                              // Program studi milik perguruan tinggi sebelumnya tidak berlaku lagi.
                              onChange: () => form.setFieldValue("id_all_prodi", ""),
                           }}
                        >
                           {(field) => (
                              <field.Combobox
                                 label="Asal Perguruan Tinggi"
                                 col="6"
                                 placeholder="Ketik minimal 3 huruf nama atau kode perguruan tinggi"
                                 options={perguruanTinggi.options}
                                 isLoading={perguruanTinggi.isLoading}
                                 onSearch={perguruanTinggi.setCari}
                                 error={getFieldError(field)}
                              />
                           )}
                        </form.AppField>
                        <form.AppField name="id_all_prodi">
                           {(field) => (
                              <field.Combobox
                                 label="Program Studi Asal"
                                 col="6"
                                 placeholder="Pilih program studi"
                                 options={prodi.options}
                                 disabled={!idAllPt}
                                 isLoading={prodi.isLoading}
                                 error={getFieldError(field)}
                              />
                           )}
                        </form.AppField>
                        <form.AppField name="nim">
                           {(field) => <field.Input label="NIM" col="4" maxLength={50} error={getFieldError(field)} />}
                        </form.AppField>
                        <form.AppField name="ipk" validators={{ onChange: ({ value }) => validasiIpk(String(value)) }}>
                           {(field) => (
                              <field.Input label="IPK" col="4" maxLength={4} placeholder="Contoh: 3.75" error={getFieldError(field)} />
                           )}
                        </form.AppField>
                        <form.AppField name="sks" validators={{ onChange: ({ value }) => validasiSks(String(value)) }}>
                           {(field) => (
                              <field.Input
                                 label="Jumlah SKS"
                                 col="4"
                                 maxLength={4}
                                 placeholder="Contoh: 144"
                                 error={getFieldError(field)}
                              />
                           )}
                        </form.AppField>
                     </div>
                  ) : (
                     <div className="row gap-y-3">
                        <form.AppField name="id_sekolah">
                           {(field) => (
                              <field.Combobox
                                 label="Asal Sekolah"
                                 col="6"
                                 placeholder="Ketik minimal 3 huruf nama sekolah atau NPSN"
                                 options={sekolah.options}
                                 isLoading={sekolah.isLoading}
                                 onSearch={sekolah.setCari}
                                 error={getFieldError(field)}
                              />
                           )}
                        </form.AppField>
                        <form.AppField name="nama_jurusan">
                           {(field) => <field.Input label="Jurusan" col="3" placeholder="Contoh: IPA" error={getFieldError(field)} />}
                        </form.AppField>
                        <form.AppField name="nilai_un">
                           {(field) => (
                              <field.Input
                                 label="Nilai UN"
                                 col="3"
                                 maxLength={20}
                                 placeholder="Contoh: 85.50"
                                 error={getFieldError(field)}
                              />
                           )}
                        </form.AppField>
                     </div>
                  )}
               </FieldGroup>
            </FieldSet>
         </form>
      </Skeleton>
   );
}
