import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import type { FilterParams } from "../utils";
import Select from "@/components/forms/select";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { iya_tidak } from "@/lib/types/iya_tidak";

export default function Filter({ search, setSearch, handleSearch, params, setParams }: FilterParams) {
   const optionsAktif = useSelectOptions(
      Object.keys(iya_tidak).map((key) => ({
         value: key,
         label: enumToLabel(key),
      })),
      "value",
      "label",
   );

   return (
      <div className="row mb-2">
         <div className="col-12 col-md-4">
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
               name="aktif"
               placeholder="Aktif"
               options={optionsAktif}
               value={params.aktif ? String(params.aktif) : ""}
               onChange={(value) => setParams((prev) => ({ ...prev, aktif: value }))}
            />
         </div>
      </div>
   );
}
