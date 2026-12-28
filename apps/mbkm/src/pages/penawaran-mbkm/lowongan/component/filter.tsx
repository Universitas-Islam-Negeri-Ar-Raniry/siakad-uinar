import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { program_mbkm } from "@/lib/types/program_mbkm";
import { enumToLabel, joinNullable, useSelectOptions } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { endpoint, type ContentOptions, type FilterParams } from "../utils";

export default function Filter({ search, setSearch, handleSearch, params, setParams }: FilterParams) {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   const optionsUnitPengampu = useSelectOptions(
      contentOptions?.program_studi?.map((item) => ({
         ...item,
         label: joinNullable(item.tingkat_pend?.jenjang, item.nama),
      })) ?? [],
      "id",
      "label",
   );
   const optionsPeriode = useSelectOptions(contentOptions?.periode ?? [], "id_periode", "nama");
   const optionsProgramMbkm = useSelectOptions(
      Object.keys(program_mbkm).map((item) => ({
         value: item,
         label: enumToLabel(item),
      })),
      "value",
      "label",
   );

   return (
      <Skeleton loading={isLoadingOptions} name="penawaran_mbkm_lowongan_filter">
         <div className="row mb-2">
            <div className="col-12 col-md-3">
               <InputGroup>
                  <InputGroupInput
                     placeholder="Cari kode, judul aktivitas, instansi..."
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
               col="3"
               placeholder="Unit Pengampu"
               options={optionsUnitPengampu}
               value={params.id_unit_pengampu || ""}
               onChange={(value) => setParams((prev) => ({ ...prev, id_unit_pengampu: value }))}
            />
            <Combobox
               col="2"
               placeholder="Periode"
               options={optionsPeriode}
               value={params.id_periode || ""}
               onChange={(value) => setParams((prev) => ({ ...prev, id_periode: value }))}
            />
            <Combobox
               col="2"
               placeholder="Program MBKM"
               options={optionsProgramMbkm}
               value={params.program_mbkm || ""}
               onChange={(value) => setParams((prev) => ({ ...prev, program_mbkm: value }))}
            />
         </div>
      </Skeleton>
   );
}
