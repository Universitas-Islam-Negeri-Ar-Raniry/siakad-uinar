import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { endpoint, type FilterContentOptions, type FilterParams } from "../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { status_periode_yudisium } from "@/lib/types/status_periode_yudisium";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { Skeleton } from "boneyard-js/react";

export default function Filter({ search, setSearch, handleSearch, params, setParams }: FilterParams) {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<FilterContentOptions>({
      endpoint,
      id: "options",
   });

   const optionsPeriode = useSelectOptions(contentOptions?.periode, "id_periode", "nama");
   const optionsStatusYudisium = useSelectOptions(
      Object.keys(status_periode_yudisium).map((key) => ({
         value: key,
         label: key,
      })),
      "value",
      "label",
   );
   const optionsIyaTidak = useSelectOptions(
      Object.keys(iya_tidak).map((key) => ({
         value: key,
         label: enumToLabel(key).toUpperCase(),
      })),
      "value",
      "label",
   );

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_data_yudisium_periode_filter">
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
                  placeholder="Periode Akademik"
                  options={optionsPeriode}
                  value={params.id_periode ? params.id_periode : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, id_periode: value }))}
               />
            </div>
            <div className="col-12 col-md-2">
               <Combobox
                  placeholder="Status"
                  options={optionsStatusYudisium}
                  value={params.status ? params.status : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, status: value }))}
               />
            </div>
            <div className="col-12 col-md-2">
               <Combobox
                  placeholder="Predikat Otomatis"
                  options={optionsIyaTidak}
                  value={params.predikat_otomatis ? params.predikat_otomatis : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, predikat_otomatis: value }))}
               />
            </div>
         </div>
      </Skeleton>
   );
}
