import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { endpoint, type ContentOptions, type FilterParams } from "../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSelectOptions } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";

export default function Filter({ search, setSearch, handleSearch, params, setParams }: FilterParams) {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   const optionsPeriode = useSelectOptions(contentOptions?.periode, "id_periode", "nama");
   const optionsTingkatPend = useSelectOptions(contentOptions?.tingkat_pend, "id", "keterangan");

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_kuesioner_jawaban">
         <div className="row mb-2">
            <div className="col-12 col-md-2">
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
            <div className="col-12 col-md-2">
               <Combobox
                  placeholder="Tingkat Pendidikan"
                  options={optionsTingkatPend}
                  value={params.id_tingkat_pend ? params.id_tingkat_pend : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, id_tingkat_pend: value }))}
               />
            </div>
         </div>
      </Skeleton>
   );
}
