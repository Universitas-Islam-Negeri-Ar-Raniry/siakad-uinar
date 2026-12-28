import Select from "@/components/forms/select";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import type { ContentOptions, FilterValues } from "../utils";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import Combobox from "@/components/forms/combobox";

export default function Filter({
   inputValue,
   setInputValue,
   contentOptions,
}: {
   inputValue: FilterValues;
   setInputValue: React.Dispatch<React.SetStateAction<FilterValues>>;
   contentOptions: ContentOptions;
}) {
   const tingkatPend = Array.isArray(contentOptions?.tingkat_pend) ? contentOptions.tingkat_pend : [];
   const angkatan = Array.isArray(contentOptions?.angkatan) ? contentOptions.angkatan : [];
   const fakultas = Array.isArray(contentOptions?.fakultas) ? contentOptions.fakultas : [];
   const programStudi = Array.isArray(contentOptions?.program_studi) ? contentOptions.program_studi : [];

   const optionsJenjangPendidikan = useSelectOptions(tingkatPend, "id", "jenjang", {});
   const optionsAngkatan = useSelectOptions(
      angkatan.map((item) => ({
         value: item.angkatan,
         label: `Angkatan ${item.angkatan}`,
      })),
      "value",
      "label",
      {},
   );
   const optionsFakultas = useSelectOptions(fakultas, "id", "nama", {});
   const optionsProgramStudi = useSelectOptions(
      programStudi.flatMap((item) =>
         !inputValue.id_fakultas || String(item.id_fakultas) === inputValue.id_fakultas
            ? [
                 {
                    value: String(item.id),
                    label: joinNullable(item.tingkat_pend.jenjang, item.nama),
                 },
              ]
            : [],
      ),
      "value",
      "label",
      {},
   );

   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <div className="col-12 col-md-1">
                  <Select
                     placeholder="Jenjang Pendidikan"
                     options={optionsJenjangPendidikan}
                     value={inputValue?.jenjang ?? ""}
                     onChange={(value) => setInputValue((prev) => ({ ...prev, jenjang: value }))}
                  />
               </div>
               <div className="col-12 col-md-2">
                  <Combobox
                     placeholder="Angkatan"
                     options={optionsAngkatan}
                     value={inputValue?.angkatan ?? ""}
                     onChange={(value) => setInputValue((prev) => ({ ...prev, angkatan: value }))}
                  />
               </div>
               <div className="col-12 col-md-3">
                  <Combobox
                     placeholder="Fakultas"
                     options={optionsFakultas}
                     value={inputValue?.id_fakultas ?? ""}
                     onChange={(value) => setInputValue((prev) => ({ ...prev, id_fakultas: value }))}
                  />
               </div>
               <div className="col-12 col-md-3">
                  <Combobox
                     placeholder="Program Studi"
                     options={optionsProgramStudi}
                     value={inputValue?.id_program_studi ?? ""}
                     onChange={(value) => setInputValue((prev) => ({ ...prev, id_program_studi: value }))}
                  />
               </div>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
