import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { endpoint, type ContentOptions, type FilterParams } from "../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import Combobox from "@/components/forms/combobox";

export default function Filter({ search, setSearch, handleSearch, setParams, params }: FilterParams) {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   const optionsPeriode = useSelectOptions(contentOptions?.periode, "id_periode", "nama");
   const optionsFakultas = useSelectOptions(contentOptions?.fakultas, "id", "nama");
   const optionsProgramStudi = useSelectOptions(
      contentOptions?.progam_studi?.map((item) => ({
         value: String(item.id),
         label: joinNullable(item.tingkat_pend.jenjang, item.nama),
      })) ?? [],
      "value",
      "label",
   );

   if (isLoadingOptions) {
      return <div>loading...</div>;
   }

   return (
      <div className="row mb-2">
         <div className="col-12 col-md-3">
            <InputGroup>
               <InputGroupInput placeholder="Pencarian..." value={search} onChange={(e) => setSearch(e.target.value)} />
               <InputGroupAddon align="inline-end">
                  <InputGroupButton variant="secondary" onClick={handleSearch}>
                     Cari
                  </InputGroupButton>
               </InputGroupAddon>
            </InputGroup>
         </div>
         <div className="col-12 col-md-2">
            <Combobox
               placeholder="Periode"
               options={optionsPeriode}
               value={params.id_periode ? params.id_periode : ""}
               onChange={(value) => setParams((prev) => ({ ...prev, id_periode: value }))}
            />
         </div>
         <div className="col-12 col-md-3">
            <Combobox
               placeholder="Fakultas"
               options={optionsFakultas}
               value={params.id_fakultas ? params.id_fakultas : ""}
               onChange={(value) => setParams((prev) => ({ ...prev, id_fakultas: value }))}
            />
         </div>
         <div className="col-12 col-md-3">
            <Combobox
               placeholder="Program Studi"
               options={optionsProgramStudi}
               value={params.id_program_studi ? params.id_program_studi : ""}
               onChange={(value) => setParams((prev) => ({ ...prev, id_program_studi: value }))}
            />
         </div>
      </div>
   );
}
