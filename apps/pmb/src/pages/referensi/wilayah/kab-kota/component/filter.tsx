import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Search } from "lucide-react";
import type { FilterParams } from "../utils";

export default function Filter({ search, setSearch, handleSearch }: FilterParams) {
   return (
      <div className="row mb-2">
         <div className="col-12 col-md-4">
            <InputGroup>
               <InputGroupAddon>
                  <Search aria-hidden="true" />
               </InputGroupAddon>
               <InputGroupInput
                  placeholder="Cari kode/nama kabupaten-kota atau provinsi..."
                  aria-label="Cari kabupaten/kota"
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
      </div>
   );
}
