import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { endpoint, type ContentOptions, type FilterParams } from "../utils";

export default function Filter({ search, setSearch, handleSearch, params, setParams }: FilterParams) {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   const optionsProgramStudi = useSelectOptions(
      contentOptions?.program_studi?.map((item) => ({
         ...item,
         label: joinNullable(item.tingkat_pend?.jenjang, item.nama),
      })) ?? [],
      "id",
      "label",
   );
   const optionsTahunKurikulum = useSelectOptions(
      contentOptions?.tahun_kurikulum?.map((item) => ({
         ...item,
         label: item.tahun,
      })) ?? [],
      "id",
      "label",
   );

   return (
      <Skeleton loading={isLoadingOptions} name="data_pelengkap_rekomendasi_mata_kuliah_pt_filter">
         <div className="row mb-2">
            <div className="col-12 col-md-4">
               <InputGroup>
                  <InputGroupInput
                     placeholder="Cari perguruan tinggi, kode/nama mata kuliah..."
                     value={search}
                     onChange={(e) => setSearch(e.target.value)}
                  />
                  <InputGroupAddon align="inline-end">
                     <InputGroupButton variant="secondary" onClick={handleSearch}>
                        Cari
                     </InputGroupButton>
                  </InputGroupAddon>
               </InputGroup>
            </div>
            <Combobox
               col="4"
               placeholder="Program Studi Asal"
               options={optionsProgramStudi}
               value={params.id_program_studi_asal || ""}
               onChange={(value) => setParams((prev) => ({ ...prev, id_program_studi_asal: value }))}
            />
            <Combobox
               col="2"
               placeholder="Tahun Kurikulum Asal"
               options={optionsTahunKurikulum}
               value={params.id_tahun_kurikulum_asal || ""}
               onChange={(value) => setParams((prev) => ({ ...prev, id_tahun_kurikulum_asal: value }))}
            />
         </div>
      </Skeleton>
   );
}
