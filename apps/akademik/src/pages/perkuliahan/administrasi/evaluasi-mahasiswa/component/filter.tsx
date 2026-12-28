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

   const optionsPeriode = useSelectOptions(contentOptions?.periode ?? [], "id_periode", "nama");
   const optionsFakultas = useSelectOptions(contentOptions?.fakultas ?? [], "id", "nama");
   const optionsProdi = useSelectOptions(
      contentOptions?.program_studi?.map((item) => ({
         ...item,
         label: joinNullable(item?.tingkat_pend?.jenjang, item?.nama),
      })) ?? [],
      "id",
      "label",
   );

   return (
      <Skeleton loading={isLoadingOptions} name="perkuliahan_administrasi_evaluasi_mahasiswa_filter">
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
                  placeholder="Periode Masuk"
                  options={optionsPeriode}
                  value={params.id_periode_masuk ? params.id_periode_masuk : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, id_periode_masuk: value }))}
               />
            </div>
            <div className="col-12 col-md-3">
               <Combobox
                  placeholder="Fakultas"
                  options={optionsFakultas}
                  value={params.id_fakultas ? params.id_fakultas : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, id_fakultas: value }))}
               />
            </div>
            <div className="col-12 col-md-3">
               <Combobox
                  placeholder="Program Studi"
                  options={params?.id_fakultas ? optionsProdi.filter((e) => e.id_fakultas === params.id_fakultas) : optionsProdi}
                  value={params.id_prodi ? params.id_prodi : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, id_prodi: value }))}
               />
            </div>
            <div className="col-12 col-md-2">
               <Select
                  placeholder="Status"
                  options={[
                     { value: "potensi_do", label: "Potensi DO" },
                     { value: "melebihi_masa_studi", label: "Melebihi Masa Studi" },
                     { value: "ipk_2", label: "IPK < 2" },
                  ]}
                  value={params.status ? params.status : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, status: value }))}
               />
            </div>
         </div>
      </Skeleton>
   );
}
