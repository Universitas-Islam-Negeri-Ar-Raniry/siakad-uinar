import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import type { FilterParams } from "../utils";

export default function Filter({ search, setSearch, handleSearch }: FilterParams) {
   return (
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
      </div>
   );
}
