import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { endpoint, type ContentOptions, type FilterParams } from "../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { Skeleton } from "boneyard-js/react";
import { useSelectOptions } from "@/lib/utils";

export default function Filter({ search, setSearch, handleSearch, params, setParams }: FilterParams) {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   const optionsFakultas = useSelectOptions(contentOptions?.fakultas ?? [], "id", "nama");

   return (
      <Skeleton loading={isLoadingOptions} name="data_pelengkap_perguruan_tinggi_program_studi_filter">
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
            <div className="col-12 col-md-3">
               <Combobox
                  placeholder="Fakultas"
                  options={optionsFakultas}
                  value={params?.id_fakultas ? params?.id_fakultas : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, id_fakultas: value }))}
               />
            </div>
         </div>
      </Skeleton>
   );
}
