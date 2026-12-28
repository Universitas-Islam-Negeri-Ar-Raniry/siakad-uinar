import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { lulusDoFormDefaults } from "@/lib/types/lulus_do";
import { endpoint, type ContentOptions } from "../utils";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { getFieldError } from "@/hooks/get-field-error";
import { useDeferredValue, useState } from "react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { RiwayatPendidikan } from "@/lib/types/riwayat_pendidikan";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";

export const Forms = withForm({
   defaultValues: lulusDoFormDefaults,
   props: {
      contentOptions: {} as ContentOptions,
   },
   render: function Render({ form, contentOptions }) {
      const [search, setSearch] = useState<string>("");

      const deferredSearch = useDeferredValue(search);

      const handleSearch = (value: string) => {
         setSearch(value);
      };

      const { content, isLoading } = useGetQueryDetail<RiwayatPendidikan[]>({
         endpoint: `${endpoint}/cari-mahasiswa`,
         params: deferredSearch ? { search: deferredSearch } : {},
      });

      const optionsPeriode = useSelectOptions(contentOptions.periode, "id_periode", "nama");
      const optionJenisKeluar = useSelectOptions(contentOptions.jenis_keluar, "id", "nama");
      const optionsMahasiswa = useSelectOptions(
         (Array.isArray(content) ? content : []).map((item) => ({
            value: String(item.id),
            label: joinNullable(
               item.nim,
               item.mahasiswa?.nama_mahasiswa,
               `(${joinNullable(item.program_studi.tingkat_pend.jenjang, item.program_studi.nama)})`,
            ),
         })),
         "value",
         "label",
      );

      return (
         <FieldSet>
            <FieldGroup className="gap-3">
               <div className="row">
                  <form.AppField
                     name="id_riwayat_pendidikan"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => {
                        return (
                           <field.Combobox
                              col="7"
                              label="Mahasiswa"
                              error={getFieldError(field)}
                              onSearch={handleSearch}
                              options={optionsMahasiswa}
                              isLoading={isLoading}
                           />
                        );
                     }}
                  </form.AppField>
                  <form.AppField
                     name="id_jenis_keluar"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionJenisKeluar))(String(value)),
                     }}
                  >
                     {(field) => (
                        <field.Select col="3" label="Status Jenis Keluar" error={getFieldError(field)} options={optionJenisKeluar} />
                     )}
                  </form.AppField>
                  <form.AppField
                     name="tanggal_keluar"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.DatePicker col="2" label="Tanggal Keluar" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
               <div className="row">
                  <form.AppField
                     name="id_periode_keluar"
                     validators={{
                        onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsPeriode))(String(value)),
                     }}
                  >
                     {(field) => <field.Select col="2" label="Periode Keluar" error={getFieldError(field)} options={optionsPeriode} />}
                  </form.AppField>
                  <form.AppField
                     name="keterangan"
                     validators={{
                        onChange: ({ value }) => composeValidators(required)(String(value)),
                     }}
                  >
                     {(field) => <field.Input col="10" label="Keterangan" error={getFieldError(field)} />}
                  </form.AppField>
               </div>
            </FieldGroup>
         </FieldSet>
      );
   },
});
