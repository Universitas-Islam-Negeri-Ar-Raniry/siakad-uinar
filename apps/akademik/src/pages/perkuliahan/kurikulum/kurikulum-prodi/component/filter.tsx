import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { jenis_kurikulum } from "@/lib/types/jenis_kurikulum";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { TahunKurikulum } from "@/lib/types/tahun_kurikulum";
import { enumToLabel, joinNullable, useSelectOptions } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";

interface FilterParams {
   endpoint: string;
   search: string;
   setSearch: React.Dispatch<React.SetStateAction<string>>;
   handleSearch: () => void;
   params: Record<string, string>;
   setParams: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}

export default function Filter({ endpoint, search, setSearch, handleSearch, params, setParams }: FilterParams) {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<{
      program_studi: ProgramStudi[];
      tahun_kurikulum: TahunKurikulum[];
   }>({
      endpoint,
      id: "options",
   });

   const optionsKurikulum = useSelectOptions(contentOptions?.tahun_kurikulum, "id", "tahun");
   const optionsProgramStudi = useSelectOptions(
      contentOptions?.program_studi?.map((item) => ({
         value: String(item.id),
         label: joinNullable(item.tingkat_pend.jenjang, item.nama),
      })) ?? [],
      "value",
      "label",
   );

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_kurikulum_kurikulum_prodi_filter">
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
            <div className="col-12 col-md-1">
               <Combobox
                  placeholder="Kurikulum"
                  options={optionsKurikulum}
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
            <div className="col-12 col-md-2">
               <Combobox
                  placeholder="Jenis Kurikulum"
                  options={Object.keys(jenis_kurikulum).map((item) => ({ value: item, label: enumToLabel(item).toUpperCase() }))}
                  value={params.jenis ? params.jenis : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, jenis: value }))}
               />
            </div>
         </div>
      </Skeleton>
   );
}
