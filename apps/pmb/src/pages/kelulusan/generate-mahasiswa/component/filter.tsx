import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Search } from "lucide-react";
import { optionsStatus, type FilterParams, type OptionItem } from "../utils";

interface FilterProps extends FilterParams {
   optionsPeriode: OptionItem[];
   optionsProdi: OptionItem[];
}

export default function Filter({ search, setSearch, handleSearch, params, setParams, optionsPeriode, optionsProdi }: FilterProps) {
   return (
      <div className="row mb-2 gap-y-2">
         <Combobox
            col="4"
            placeholder="Semua periode pendaftaran"
            options={optionsPeriode}
            value={params.id_periode_pendaftaran}
            // Prodi bergantung pada periode, jadi dikosongkan saat periode berganti.
            onChange={(value) => setParams((prev) => ({ ...prev, id_periode_pendaftaran: value, id_program_studi: "" }))}
         />
         <Combobox
            col="3"
            placeholder="Semua program studi"
            options={optionsProdi}
            value={params.id_program_studi}
            onChange={(value) => setParams((prev) => ({ ...prev, id_program_studi: value }))}
         />
         <Combobox
            col="2"
            placeholder="Semua status"
            options={optionsStatus}
            value={params.status}
            onChange={(value) => setParams((prev) => ({ ...prev, status: value }))}
         />
         <div className="col-12 col-md-3">
            <InputGroup>
               <InputGroupAddon>
                  <Search aria-hidden="true" />
               </InputGroupAddon>
               <InputGroupInput
                  placeholder="Cari nama, kode pendaftar, NIK, atau NIM..."
                  aria-label="Cari pendaftar"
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
