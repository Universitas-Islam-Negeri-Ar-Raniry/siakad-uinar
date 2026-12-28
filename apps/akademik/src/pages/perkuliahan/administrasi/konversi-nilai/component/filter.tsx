import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { endpoint, type ContentOptions, type FilterParams } from "../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import Select from "@/components/forms/select";
import { Skeleton } from "boneyard-js/react";

export default function Filter({ search, setSearch, handleSearch, params, setParams }: FilterParams) {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "options",
   });

   const optionsProgramStudi = useSelectOptions(
      contentOptions?.program_studi?.map((item) => ({
         ...item,
         label: joinNullable(item.tingkat_pend.jenjang, item.nama),
      })),
      "id",
      "label",
   );
   const optionsPeriode = useSelectOptions(contentOptions?.periode, "id_periode", "nama");
   const statusMahasiswa = useSelectOptions(contentOptions?.status_mahasiswa, "id", "nama");

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_administrasi_konversi_nilai_filter">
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
                  placeholder="Periode Akademik"
                  options={optionsPeriode}
                  value={params.id_periode ? params.id_periode : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, id_periode: value }))}
               />
            </div>
            <div className="col-12 col-md-2">
               <Select
                  placeholder="Status Mahasiswa"
                  options={statusMahasiswa}
                  value={params.id_status_mahasiswa ? params.id_status_mahasiswa : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, id_status_mahasiswa: value }))}
               />
            </div>
         </div>
      </Skeleton>
   );
}
