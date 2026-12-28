import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { appFormValuesDetail, endpoint } from "../../../utils";
import type { KegiatanPendukung } from "@/lib/types/kegiatan_pendukung";
import { getFieldError } from "@/hooks/get-field-error";
import { enumToLabel, joinNullable, useSelectOptions } from "@/lib/utils";
import { useDeferredValue, useState } from "react";
import { useGetQuery } from "@/hooks/use-get-query";
import type { RiwayatPendidikan } from "@/lib/types/riwayat_pendidikan";
import { iya_bukan } from "@/lib/types/iya_bukan";
import { composeValidators, notInList, required } from "@/hooks/validation-schema";
import { Separator } from "@/components/ui/separator";

export const FormPesertaAdd = withForm({
   defaultValues: appFormValuesDetail,
   props: {
      content: {} as KegiatanPendukung,
   },
   render: function Render({ form }) {
      const [search, setSearch] = useState<string>("");

      const deferredSearch = useDeferredValue(search);

      const handleSearch = (value: string) => {
         setSearch(value);
      };

      const { results: daftarMahasiswa, isLoading } = useGetQuery<RiwayatPendidikan>({
         endpoint: `${endpoint}/peserta/cari-mahasiswa`,
         params: deferredSearch ? { search: deferredSearch } : {},
         enabled: Boolean(deferredSearch),
         usePagination: false,
      });

      const optionsMahasiswa = useSelectOptions(
         daftarMahasiswa?.map((item) => ({
            ...item,
            label: joinNullable(item.nim, item.mahasiswa?.nama_mahasiswa),
         })) ?? [],
         "id",
         "label",
      );
      const optionsKetua = useSelectOptions(
         Object.keys(iya_bukan).map((item) => ({
            value: item,
            label: enumToLabel(item).toUpperCase(),
         })),
         "value",
         "label",
      );

      return (
         <>
            <Separator className="mt-4" />
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <form.AppField
                        name="id_riwayat_pendidikan"
                        validators={{
                           onChange: ({ value }) => composeValidators(required, (val) => notInList(val, optionsMahasiswa))(String(value)),
                        }}
                     >
                        {(field) => (
                           <field.Combobox
                              col="5"
                              label="Mahasiswa"
                              error={getFieldError(field)}
                              isLoading={isLoading}
                              options={optionsMahasiswa}
                              onSearch={handleSearch}
                           />
                        )}
                     </form.AppField>
                     <form.AppField
                        name="apakah_ketua"
                        validators={{
                           onChange: ({ value }) => composeValidators((val) => notInList(val, optionsKetua))(String(value)),
                        }}
                     >
                        {(field) => <field.Select col="2" label="Ketua" error={getFieldError(field)} options={optionsKetua} />}
                     </form.AppField>
                  </div>
               </FieldGroup>
            </FieldSet>
         </>
      );
   },
});
