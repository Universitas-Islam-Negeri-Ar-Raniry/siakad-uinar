import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { endpoint, type ContentOptions, type FilterParams } from "../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";

export default function Filter({ search, setSearch, handleSearch, params, setParams }: FilterParams) {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   const optionsTahunKurikulum = useSelectOptions(contentOptions?.tahun_kurikulum ?? [], "id", "tahun");
   const optionsProgramStudi = useSelectOptions(
      contentOptions?.program_studi?.map((item) => ({
         ...item,
         label: joinNullable(item?.tingkat_pend?.jenjang, item?.nama),
      })) ?? [],
      "id",
      "label",
   );

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_kurikulum_manajemen_capaian_filter">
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
                  placeholder="Tahun Kurikulum"
                  options={optionsTahunKurikulum}
                  value={params.id_tahun_kurikulum ? params.id_tahun_kurikulum : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, id_tahun_kurikulum: value }))}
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
      </Skeleton>
   );
}
