import { joinNullable, useSelectOptions } from "@/lib/utils";
import type { ContentOptions, FilterParams } from "../utils";
import Combobox from "@/components/forms/combobox";
import { FieldGroup, FieldSet } from "@/components/ui/field";

export default function Filter({
   contentOptions,
   params,
   setParams,
}: {
   contentOptions: ContentOptions;
   params: FilterParams;
   setParams: React.Dispatch<React.SetStateAction<FilterParams>>;
}) {
   const optionsPeriode = useSelectOptions(contentOptions?.periode, "id_periode", "nama");
   const optionsProgramStudi = useSelectOptions(
      contentOptions?.program_studi?.map((item) => ({
         value: String(item.id),
         label: joinNullable(item.tingkat_pend.jenjang, item.nama),
      })) ?? [],
      "value",
      "label",
   );

   return (
      <FieldSet>
         <FieldGroup className="gap-3">
            <div className="row">
               <div className="col-12 col-md-2">
                  <Combobox
                     label="Periode Akademik"
                     options={optionsPeriode}
                     value={params.id_periode ?? ""}
                     onChange={(value) => setParams((prev) => ({ ...prev, id_periode: String(value) }))}
                  />
               </div>
               <div className="col-12 col-md-2">
                  <Combobox
                     label="Periode Masuk"
                     options={optionsPeriode}
                     value={params.periode_masuk ?? ""}
                     onChange={(value) => setParams((prev) => ({ ...prev, periode_masuk: String(value) }))}
                  />
               </div>
               <div className="col-12 col-md-4">
                  <Combobox
                     label="Program Studi"
                     options={optionsProgramStudi}
                     value={params.id_program_studi ?? ""}
                     onChange={(value) => setParams((prev) => ({ ...prev, id_program_studi: String(value) }))}
                  />
               </div>
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
