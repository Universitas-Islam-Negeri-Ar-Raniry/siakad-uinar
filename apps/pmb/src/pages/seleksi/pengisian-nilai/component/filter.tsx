import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import type { OptionItem } from "@/pages/pengaturan/jadwal-seleksi/utils";
import { Search } from "lucide-react";
import { LABEL_STATUS_PENGISIAN, type FilterParams } from "../utils";

interface FilterProps extends FilterParams {
   optionsPeriode: OptionItem[];
   optionsJenisProgram: OptionItem[];
   optionsTahapan: OptionItem[];
}

const optionsStatus: OptionItem[] = Object.entries(LABEL_STATUS_PENGISIAN).map(([value, label]) => ({ value, label }));

export default function Filter({ search, setSearch, handleSearch, params, setParams, optionsPeriode, optionsJenisProgram, optionsTahapan }: FilterProps) {
   return (
      <div className="row mb-2 gap-y-2">
         <Combobox
            col="3"
            placeholder="Semua periode"
            options={optionsPeriode}
            value={params.id_periode_pendaftaran}
            // Jenis program milik periode, jadi dikosongkan saat periode berganti.
            onChange={(value) => setParams((prev) => ({ ...prev, id_periode_pendaftaran: value, id_jenis_program_periode_pendaftaran: "" }))}
         />
         <Combobox
            col="3"
            placeholder={params.id_periode_pendaftaran ? "Semua jenis program" : "Pilih periode dulu"}
            options={optionsJenisProgram}
            value={params.id_jenis_program_periode_pendaftaran}
            onChange={(value) => setParams((prev) => ({ ...prev, id_jenis_program_periode_pendaftaran: value }))}
         />
         <Combobox
            col="3"
            placeholder="Semua tahapan"
            options={optionsTahapan}
            value={params.id_jenis_seleksi}
            onChange={(value) => setParams((prev) => ({ ...prev, id_jenis_seleksi: value }))}
         />
         <Combobox
            col="3"
            placeholder="Semua status"
            options={optionsStatus}
            value={params.status}
            onChange={(value) => setParams((prev) => ({ ...prev, status: value }))}
         />
         <div className="col-12 col-md-6">
            <InputGroup>
               <InputGroupAddon>
                  <Search aria-hidden="true" />
               </InputGroupAddon>
               <InputGroupInput
                  placeholder="Cari tahapan atau jenis program..."
                  aria-label="Cari jadwal"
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
