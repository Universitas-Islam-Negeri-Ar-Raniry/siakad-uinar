import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { endpoint, type ContentOptions, type FilterParams } from "../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import Select from "@/components/forms/select";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import Combobox from "@/components/forms/combobox";
import { Skeleton } from "boneyard-js/react";

export default function Filter({ search, setSearch, handleSearch, params, setParams }: FilterParams) {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options-list",
   });

   const optionsAngkatan = useSelectOptions(contentOptions?.angkatan, "angkatan", "angkatan");
   const optionsPeriode = useSelectOptions(contentOptions?.periode, "id_periode", "nama");
   const optionsProgramStudi = useSelectOptions(
      contentOptions?.program_studi?.map((item) => ({
         value: String(item.id),
         label: joinNullable(item.tingkat_pend.jenjang, item.nama),
      })),
      "value",
      "label",
   );

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_administrasi_mahasiswa_keluar_filter">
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
                  placeholder="Program Studi"
                  options={optionsProgramStudi}
                  value={params.id_program_studi ? String(params.id_program_studi) : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, id_program_studi: value }))}
               />
            </div>
            <div className="col-12 col-md-2">
               <Select
                  name="id_periode"
                  placeholder="Periode Akademik"
                  options={optionsPeriode}
                  value={params.id_periode ? String(params.id_periode) : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, id_periode: value }))}
               />
            </div>
            <div className="col-12 col-md-2">
               <Select
                  name="angkatan"
                  placeholder="Angkatan"
                  options={optionsAngkatan}
                  value={params.angkatan ? String(params.angkatan) : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, angkatan: value }))}
               />
            </div>
         </div>
      </Skeleton>
   );
}
