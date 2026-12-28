import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Search } from "lucide-react";
import { optionsWajib, type FilterParams, type OptionItem } from "../utils";

interface FilterProps extends FilterParams {
   optionsPeriodePendaftaran: OptionItem[];
   optionsJenisSyarat: OptionItem[];
}

export default function Filter({
   search,
   setSearch,
   handleSearch,
   params,
   setParams,
   optionsPeriodePendaftaran,
   optionsJenisSyarat,
}: FilterProps) {
   return (
      <div className="row mb-2 gap-y-2">
         <div className="col-12 col-md-4">
            <InputGroup>
               <InputGroupAddon>
                  <Search aria-hidden="true" />
               </InputGroupAddon>
               <InputGroupInput
                  placeholder="Cari kode atau nama syarat, atau jenis syarat..."
                  aria-label="Cari syarat seleksi"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                     if (e.key === "Enter") handleSearch();
                  }}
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
            placeholder="Semua periode pendaftaran"
            options={optionsPeriodePendaftaran}
            value={params.id_periode_pendaftaran || ""}
            onChange={(value) => setParams((prev) => ({ ...prev, id_periode_pendaftaran: value }))}
         />
         <Combobox
            col="2"
            placeholder="Semua jenis syarat"
            options={optionsJenisSyarat}
            value={params.id_jenis_syarat_seleksi || ""}
            onChange={(value) => setParams((prev) => ({ ...prev, id_jenis_syarat_seleksi: value }))}
         />
         <Combobox
            col="2"
            placeholder="Semua status"
            options={optionsWajib}
            value={params.wajib || ""}
            onChange={(value) => setParams((prev) => ({ ...prev, wajib: value }))}
         />
      </div>
   );
}
