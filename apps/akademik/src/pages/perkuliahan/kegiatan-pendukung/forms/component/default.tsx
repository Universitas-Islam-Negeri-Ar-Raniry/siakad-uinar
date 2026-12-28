import { withForm } from "@/hooks/form";
import { appFormValues, endpoint, type ContentOptionsForms } from "../../utils";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { useDeferredValue, useState } from "react";
import { useGetQuery } from "@/hooks/use-get-query";
import type { Instansi } from "@/lib/types/instansi";
import { useParams } from "react-router-dom";

export const DefaultForms = withForm({
   defaultValues: appFormValues,
   props: {
      contentOptions: {} as ContentOptionsForms,
      selectedInstansi: [] as { value: string; label: string }[],
   },
   render: function Render({ form, contentOptions, selectedInstansi }) {
      const { id } = useParams();

      const optionsUnit = useSelectOptions(
         contentOptions?.program_studi?.map((item) => ({
            ...item,
            label: joinNullable(item.tingkat_pend.jenjang, item.nama),
         })) ?? [],
         "id",
         "label",
      );
      const optionsPeriode = useSelectOptions(contentOptions?.periode ?? [], "id_periode", "nama");
      const optionsJenis = useSelectOptions(contentOptions?.jenis_kegiatan_pendukung ?? [], "id", "nama");

      const [search, setSearch] = useState<string>("");

      const deferredSearch = useDeferredValue(search);

      const handleSearch = (value: string) => {
         setSearch(value);
      };

      const { results, isLoading } = useGetQuery<Instansi>({
         endpoint: `${endpoint}/cari-instansi`,
         params: deferredSearch ? { search: deferredSearch } : {},
         usePagination: false,
         enabled: Boolean(deferredSearch),
      });

      const optionsInstansi = [...useSelectOptions(results ?? [], "id", "nama"), ...selectedInstansi];

      return (
         <>
            <div className="row">
               <form.AppField
                  name="id_program_studi"
                  validators={{
                     onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsUnit))(String(value)),
                  }}
               >
                  {(field) => (
                     <field.Combobox col="3" label="Unit" error={getFieldError(field)} options={optionsUnit} disabled={Boolean(id)} />
                  )}
               </form.AppField>
               <form.AppField
                  name="id_periode"
                  validators={{
                     onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPeriode))(String(value)),
                  }}
               >
                  {(field) => (
                     <field.Combobox
                        col="2"
                        label="Periode Akademik"
                        error={getFieldError(field)}
                        options={optionsPeriode}
                        disabled={Boolean(id)}
                     />
                  )}
               </form.AppField>
               <form.AppField
                  name="id_jenis_kegiatan_pendukung"
                  validators={{
                     onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsJenis))(String(value)),
                  }}
               >
                  {(field) => (
                     <field.Combobox
                        col="4"
                        label="Jenis Kegiatan"
                        error={getFieldError(field)}
                        options={optionsJenis}
                        disabled={Boolean(id)}
                     />
                  )}
               </form.AppField>
            </div>
            <div className="row">
               <form.AppField
                  name="nama"
                  validators={{
                     onChange: ({ value }) => composeValidators(required)(String(value)),
                  }}
               >
                  {(field) => <field.Input col="4" label="Nama Kegiatan" error={getFieldError(field)} />}
               </form.AppField>
               <form.AppField name="nama_en">{(field) => <field.Input col="4" label="Nama Kegiatan (EN)" />}</form.AppField>
               <form.AppField name="kelompok">{(field) => <field.Input col="4" label="Kelompok" />}</form.AppField>
            </div>
            <div className="row">
               <form.AppField
                  name="id_instansi"
                  validators={{
                     onChange: ({ value }) => composeValidators((val) => notInList(val, optionsInstansi))(String(value)),
                  }}
               >
                  {(field) => (
                     <field.Combobox
                        col="4"
                        label="Nama Instansi"
                        onSearch={handleSearch}
                        isLoading={isLoading}
                        options={optionsInstansi}
                     />
                  )}
               </form.AppField>
               <form.AppField name="tanggal_mulai">{(field) => <field.DatePicker col="2" label="Tanggal Mulai" />}</form.AppField>
               <form.AppField name="tanggal_selesai">{(field) => <field.DatePicker col="2" label="Tanggal Selesai" />}</form.AppField>
               <form.AppField name="nomor_sk">{(field) => <field.DatePicker col="2" label="Nomor SK" />}</form.AppField>
               <form.AppField name="tanggal_sk">{(field) => <field.DatePicker col="2" label="Tanggal SK" />}</form.AppField>
            </div>
         </>
      );
   },
});
