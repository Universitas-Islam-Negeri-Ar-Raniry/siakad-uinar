import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { endpoint, type ContentOptions, type FilterParams } from "../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import Select from "@/components/forms/select";
import { status_valid_aktivitas } from "@/lib/types/status_valid_aktivitas";
import { Skeleton } from "boneyard-js/react";

export default function Filter({ search, setSearch, handleSearch, params, setParams }: FilterParams) {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "filter-options",
   });

   const optionsPeriode = useSelectOptions(contentOptions?.periode ?? [], "id_periode", "nama");
   const optionsJenisAktivitas = useSelectOptions(contentOptions?.jenis_aktivitas_mahasiswa ?? [], "id", "nama");
   const optionsKelompok = useSelectOptions(contentOptions?.kelompok_aktivitas_mahasiswa ?? [], "id", "nama");
   const optionsValid = useSelectOptions(
      Object.keys(status_valid_aktivitas).map((item) => ({
         value: item,
         label: enumToLabel(item),
      })),
      "value",
      "label",
   );

   return (
      <Skeleton loading={isLoadingOptions} name="kemahasiswaan_aktivitas_aktivitas_dan_prestasi_filter">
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
                  placeholder="Periode"
                  options={optionsPeriode}
                  value={params.id_periode ? params.id_periode : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, id_periode: value }))}
               />
            </div>
            <div className="col-12 col-md-2">
               <Select
                  placeholder="Jenis Aktivitas"
                  options={optionsJenisAktivitas}
                  value={params.id_jenis_aktivitas_mahasiswa ? params.id_jenis_aktivitas_mahasiswa : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, id_jenis_aktivitas_mahasiswa: value }))}
               />
            </div>
            <div className="col-12 col-md-4">
               <Combobox
                  placeholder="Kelompok Aktivitas"
                  options={optionsKelompok}
                  value={params.id_kelompok_aktivitas_mahasiswa ? params.id_kelompok_aktivitas_mahasiswa : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, id_kelompok_aktivitas_mahasiswa: value }))}
               />
            </div>
            <div className="col-12 col-md-2">
               <Select
                  placeholder="Valid"
                  options={optionsValid}
                  value={params.valid ? params.valid : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, valid: value }))}
               />
            </div>
         </div>
      </Skeleton>
   );
}
