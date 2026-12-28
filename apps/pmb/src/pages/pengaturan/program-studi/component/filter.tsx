import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Search } from "lucide-react";
import type { FilterParams, OptionItem } from "../utils";

interface FilterProps extends FilterParams {
   optionsPeriodePendaftaran: OptionItem[];
}

export default function Filter({ search, setSearch, handleSearch, params, setParams, optionsPeriodePendaftaran }: FilterProps) {
   return (
      <div className="row mb-2 gap-y-2">
         <div className="col-12 col-md-4">
            <InputGroup>
               <InputGroupAddon>
                  <Search aria-hidden="true" />
               </InputGroupAddon>
               <InputGroupInput
                  placeholder="Cari kode atau nama program studi..."
                  aria-label="Cari program studi"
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
            col="5"
            placeholder="Semua periode pendaftaran"
            options={optionsPeriodePendaftaran}
            value={params.id_periode_pendaftaran || ""}
            onChange={(value) =>
               setParams((prev) => ({
                  ...prev,
                  id_periode_pendaftaran: value,
               }))
            }
         />
      </div>
   );
}
