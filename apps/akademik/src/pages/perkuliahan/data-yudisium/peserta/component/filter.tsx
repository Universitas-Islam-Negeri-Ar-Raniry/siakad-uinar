import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { endpoint, type ContentOptions, type FilterParams } from "../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";

export default function Filter({ search, setSearch, handleSearch, params, setParams }: FilterParams) {
   const { content: contentOptions, isLoading: isLoadingOptoins } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   const optionsPeriodeYudisium = useSelectOptions(
      contentOptions?.periode_yudisium?.map((item) => ({
         ...item,
         label: joinNullable(item.nama, item.periode.nama),
      })) ?? [],
      "id",
      "label",
   );

   return (
      <Skeleton loading={isLoadingOptoins} name="perkuliahan_data_yudisium_peserta_filter">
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
            <div className="col-12 col-md-4">
               <Combobox
                  placeholder="Periode Yudisium"
                  options={optionsPeriodeYudisium}
                  value={params.id_periode_yudisium ? params.id_periode_yudisium : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, id_periode_yudisium: value }))}
               />
            </div>
         </div>
      </Skeleton>
   );
}
