import { withForm } from "@/hooks/form";
import { appFormValues, endpoint, type ContentOptionsForms } from "../utils";
import { Field, FieldContent, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { getFieldError } from "@/hooks/get-field-error";
import { useDeferredValue, useState } from "react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import type { RiwayatPendidikan } from "@/lib/types/riwayat_pendidikan";
import { Input } from "@/components/ui/input";

export const DataLama = withForm({
   defaultValues: appFormValues,
   props: {
      contentOptions: {} as ContentOptionsForms,
   },
   render: function Render({ form, contentOptions }) {
      const [keyword, setKeyword] = useState<string>("");

      const deferredSearch = useDeferredValue(keyword);

      const handleSearchMahasiswa = (value: string) => {
         setKeyword(value);
      };

      const { content: daftarMahasiswa } = useGetQueryDetail<RiwayatPendidikan[]>({
         endpoint: `${endpoint}/cari-mahasiswa`,
         params: deferredSearch ? { keyword: deferredSearch } : {},
      });

      const optionsMahasiswa = useSelectOptions(
         (Array.isArray(daftarMahasiswa) ? daftarMahasiswa : []).map((item) => ({
            value: String(item.id),
            label: joinNullable(item.nim, item.mahasiswa?.nama_mahasiswa),
         })),
         "value",
         "label",
      );

      return (
         <>
            <FieldSet>
               <FieldLegend>
                  <h3 className="text-sm font-semibold">Data Mahasiswa</h3>
                  <p className="text-sm text-muted-foreground">Identitas mahasiswa saat ini.</p>
               </FieldLegend>
            </FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField name="id_riwayat_pendidikan">
                     {(field) => (
                        <field.Combobox
                           label="NIM Lama"
                           error={getFieldError(field)}
                           onSearch={handleSearchMahasiswa}
                           options={optionsMahasiswa}
                        />
                     )}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.Subscribe selector={(state) => state.values.id_riwayat_pendidikan}>
                     {(value) => {
                        const item = (Array.isArray(daftarMahasiswa) ? daftarMahasiswa : []).find((e) => String(e.id) === value);

                        return (
                           <Field className="col-12">
                              <FieldContent>
                                 <FieldLabel>Program Studi Asal</FieldLabel>
                                 <Input
                                    placeholder="Program Studi Asal"
                                    readOnly={true}
                                    value={joinNullable(item?.program_studi.tingkat_pend.jenjang, item?.program_studi.nama)}
                                 />
                              </FieldContent>
                           </Field>
                        );
                     }}
                  </form.Subscribe>
               </div>
               <div className="row">
                  <form.AppField name="tanggal_keluar">
                     {(field) => <field.DatePicker label="Tanggal Keluar" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <Field className="col-12">
                     <FieldContent>
                        <FieldLabel>Periode Keluar</FieldLabel>
                        <Input placeholder="Periode Keluar" readOnly={true} value={contentOptions?.periode?.nama} />
                     </FieldContent>
                  </Field>
               </div>
            </FieldGroup>
         </>
      );
   },
});
