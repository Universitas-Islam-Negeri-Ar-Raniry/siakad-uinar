import { withForm } from "@/hooks/form";
import { appFormValues, endpoint, type SelectedOptions } from "../../utils";
import { useDeferredValue, useState } from "react";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import type { RiwayatPendidikan } from "@/lib/types/riwayat_pendidikan";
import { useGetQuery } from "@/hooks/use-get-query";
import { getFieldError } from "@/hooks/get-field-error";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import type { PeriodeYudisium } from "@/lib/types/periode_yudisium";
import { useParams } from "react-router-dom";

export const DefaultForms = withForm({
   defaultValues: appFormValues,
   props: {
      selectedMahasiswa: [] as SelectedOptions[],
      selectedPeriodeYudisium: [] as SelectedOptions[],
   },
   render: function Render({ form, selectedMahasiswa, selectedPeriodeYudisium }) {
      const { id } = useParams();

      const [keyword, setKeyword] = useState<string>("");

      const deferredSearch = useDeferredValue(keyword);

      const handleSearchMahasiswa = (value: string) => {
         return !id && setKeyword(value);
      };

      const { results: daftarMahasiswa } = useGetQuery<RiwayatPendidikan & { periode_yudisium: PeriodeYudisium[] }>({
         endpoint: `${endpoint}/cari-mahasiswa`,
         params: deferredSearch ? { search: deferredSearch } : {},
         enabled: Boolean(deferredSearch),
      });

      const optionsMahasiswa = useSelectOptions(
         (Array.isArray(daftarMahasiswa) ? daftarMahasiswa : []).map((item) => ({
            ...item,
            value: String(item.id),
            label: joinNullable(item.nim, item.mahasiswa?.nama_mahasiswa),
         })),
         "value",
         "label",
      );
      const optionsPeriodeYudisium = useSelectOptions(
         (Array.isArray(daftarMahasiswa) ? daftarMahasiswa : [])?.flatMap((item) =>
            item.periode_yudisium?.map((py) => ({
               ...py,
               label: joinNullable(py.nama, py.periode.nama),
            })),
         ),
         "id",
         "label",
      );

      return (
         <>
            <div className="row">
               <form.AppField
                  name="id_riwayat_pendidikan"
                  validators={{
                     onChange: ({ value }) => {
                        form.setFieldValue(
                           "ipk",
                           String(
                              optionsMahasiswa.find((e) => e.value === value)?.status_semester?.[0]?.ipk_lulus ||
                                 selectedMahasiswa?.[0]?.ipk,
                           ),
                        );

                        return composeValidators(required, (val) => notInList(val, [...optionsMahasiswa, ...selectedMahasiswa]))(
                           String(value),
                        );
                     },
                  }}
               >
                  {(field) => (
                     <field.Combobox
                        col="4"
                        label="Mahasiswa"
                        onSearch={handleSearchMahasiswa}
                        options={[...optionsMahasiswa, ...selectedMahasiswa]}
                        error={getFieldError(field)}
                        disabled={Boolean(id)}
                     />
                  )}
               </form.AppField>
               <form.AppField
                  name="id_periode_yudisium"
                  validators={{
                     onChange: ({ value }) =>
                        composeValidators(required, (val) => notInList(val, [...optionsPeriodeYudisium, ...selectedPeriodeYudisium]))(
                           String(value),
                        ),
                  }}
               >
                  {(field) => (
                     <field.Combobox
                        col="4"
                        label="Periode Yudisium"
                        options={[...optionsPeriodeYudisium, ...selectedPeriodeYudisium]}
                        error={getFieldError(field)}
                        disabled={Boolean(id)}
                     />
                  )}
               </form.AppField>
               <form.AppField name="tanggal_keluar">{(field) => <field.DatePicker col="2" label="Tanggal Keluar" />}</form.AppField>
               <form.AppField name="tanggal_sk_yudisium">
                  {(field) => <field.DatePicker col="2" label="Tanggal SK Yudisium" />}
               </form.AppField>
            </div>
            <div className="row">
               <form.AppField name="nomor_sk_yudisium">{(field) => <field.Input col="3" label="Nomor SK Yudisium" />}</form.AppField>
               <form.AppField name="tanggal_ijazah">{(field) => <field.DatePicker col="2" label="Tanggal Ijazah" />}</form.AppField>
               <form.AppField name="nomor_ijazah_pt">
                  {(field) => <field.Input col="3" label="No. Ijazah dari Perguruan Tinggi" />}
               </form.AppField>
               <form.AppField name="tanggal_transkrip">{(field) => <field.DatePicker col="2" label="Tanggal Transkrip" />}</form.AppField>
               <form.AppField name="nomor_transkrip">{(field) => <field.Input col="2" label="Nomor Transkrip" />}</form.AppField>
            </div>
            <div className="row">
               <form.AppField name="nomor_skpi">{(field) => <field.Input col="2" label="Nomor SKPI" />}</form.AppField>
               <form.AppField name="tanggal_skpi">{(field) => <field.DatePicker col="2" label="Tanggal SKPI" />}</form.AppField>
               <form.AppField name="nomor_ijazah_nasional">
                  {(field) => <field.Input col="3" label="No. Ijazah Nasional (PISN/Sertifikat Profesi)" />}
               </form.AppField>
               <form.AppField name="nirl">{(field) => <field.Input col="2" label="NIRL" />}</form.AppField>
               <form.AppField
                  name="ipk"
                  validators={{
                     onChange: ({ value }) => composeValidators(required)(String(value)),
                  }}
               >
                  {(field) => <field.Input col="1" label="IPK" disabled={true} />}
               </form.AppField>
            </div>
         </>
      );
   },
});
