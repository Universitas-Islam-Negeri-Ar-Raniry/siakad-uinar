import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Search } from "lucide-react";
import type { FilterParams, OptionItem } from "../utils";

interface FilterProps extends FilterParams {
   optionsPeriodePendaftaran: OptionItem[];
   optionsJenisSeleksi: OptionItem[];
   /** Jenis program milik periode terpilih; kosong bila periode belum dipilih. */
   optionsJenisProgram: OptionItem[];
}

export default function Filter({
   search,
   setSearch,
   handleSearch,
   params,
   setParams,
   optionsPeriodePendaftaran,
   optionsJenisSeleksi,
   optionsJenisProgram,
}: FilterProps) {
   return (
      <div className="row mb-2 gap-y-2">
         <div className="col-12 col-md-4">
            <InputGroup>
               <InputGroupAddon>
                  <Search aria-hidden="true" />
               </InputGroupAddon>
               <InputGroupInput
                  placeholder="Cari jenis seleksi, jenis program, atau ruang..."
                  aria-label="Cari jadwal seleksi"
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
            onChange={(value) =>
               setParams((prev) => ({
                  ...prev,
                  id_periode_pendaftaran: value,
                  // Jenis program terikat periode, jadi direset saat periode berganti.
                  id_jenis_program_periode_pendaftaran: "",
               }))
            }
         />
         <Combobox
            col="2"
            placeholder={params.id_periode_pendaftaran ? "Semua jenis program" : "Pilih periode dulu"}
            options={optionsJenisProgram}
            value={params.id_jenis_program_periode_pendaftaran || ""}
            onChange={(value) =>
               setParams((prev) => ({
                  ...prev,
                  id_jenis_program_periode_pendaftaran: value,
               }))
            }
         />
         <Combobox
            col="2"
            placeholder="Semua jenis seleksi"
            options={optionsJenisSeleksi}
            value={params.id_jenis_seleksi || ""}
            onChange={(value) =>
               setParams((prev) => ({
                  ...prev,
                  id_jenis_seleksi: value,
               }))
            }
         />
      </div>
   );
}
