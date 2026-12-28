import Select from "@/components/forms/select";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import type { FilterParams } from "../utils";
import { useSelectOptions } from "@/lib/utils";

export default function Filter({ periode, angkatan, search, setSearch, handleSearch, params, setParams }: FilterParams) {
   const optionsPeriode = useSelectOptions(periode, "id_periode", "nama");
   const optionsAngkatan = useSelectOptions(angkatan, "angkatan", "angkatan");

   return (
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
            <Select
               name="id_periode"
               placeholder="Periode Akademik"
               options={optionsPeriode}
               value={params.id_periode ? String(params.id_periode) : ""}
               onChange={(value) => setParams((prev) => ({ ...prev, id_periode: value }))}
            />
         </div>
         <div className="col-12 col-md-1">
            <Select
               name="angkatan"
               placeholder="Angkatan"
               options={optionsAngkatan}
               value={params.angkatan ? String(params.angkatan) : ""}
               onChange={(value) => setParams((prev) => ({ ...prev, angkatan: value }))}
            />
         </div>
      </div>
   );
}
