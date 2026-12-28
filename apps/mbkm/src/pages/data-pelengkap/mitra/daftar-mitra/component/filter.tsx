import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { useSelectOptions } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { endpoint, type ContentOptions, type FilterParams } from "../utils";

export default function Filter({ search, setSearch, handleSearch, params, setParams }: FilterParams) {
   const { content: contentOptions, isLoading: isLoadingOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   const optionsJenisMitra = useSelectOptions(contentOptions?.jenis_mitra ?? [], "id", "nama");
   const optionsJenisIndustri = useSelectOptions(contentOptions?.jenis_industri ?? [], "id", "nama");
   const optionsUkuranMitra = useSelectOptions(contentOptions?.ukuran_mitra ?? [], "id", "nama");

   return (
      <Skeleton loading={isLoadingOptions} name="data_pelengkap_mitra_daftar_mitra_filter">
         <div className="row mb-2">
            <div className="col-12 col-md-3">
               <InputGroup>
                  <InputGroupInput placeholder="Cari nama, telepon, email..." value={search} onChange={(e) => setSearch(e.target.value)} />
                  <InputGroupAddon align="inline-end">
                     <InputGroupButton variant="secondary" onClick={handleSearch}>
                        Cari
                     </InputGroupButton>
                  </InputGroupAddon>
               </InputGroup>
            </div>
            <Combobox
               col="5"
               placeholder="Jenis Mitra"
               options={optionsJenisMitra}
               value={params.id_jenis_mitra || ""}
               onChange={(value) => setParams((prev) => ({ ...prev, id_jenis_mitra: value }))}
            />
            <Combobox
               col="2"
               placeholder="Jenis Industri"
               options={optionsJenisIndustri}
               value={params.id_jenis_industri || ""}
               onChange={(value) => setParams((prev) => ({ ...prev, id_jenis_industri: value }))}
            />
            <Combobox
               col="2"
               placeholder="Ukuran Mitra"
               options={optionsUkuranMitra}
               value={params.id_ukuran_mitra || ""}
               onChange={(value) => setParams((prev) => ({ ...prev, id_ukuran_mitra: value }))}
            />
         </div>
      </Skeleton>
   );
}
