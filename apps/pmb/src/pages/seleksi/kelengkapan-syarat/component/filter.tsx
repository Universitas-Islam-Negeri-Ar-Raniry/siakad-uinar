import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Search } from "lucide-react";
import { ITEM_KELENGKAPAN, LABEL_ITEM, LABEL_STATUS, type FilterParams, type OptionItem } from "../utils";

interface FilterProps extends FilterParams {
   optionsPeriode: OptionItem[];
   optionsJenisProgram: OptionItem[];
}

const optionsStatus: OptionItem[] = Object.entries(LABEL_STATUS).map(([value, label]) => ({ value, label }));
const optionsKurang: OptionItem[] = ITEM_KELENGKAPAN.map((value) => ({ value, label: `Kurang ${LABEL_ITEM[value].toLowerCase()}` }));
const optionsDihubungi: OptionItem[] = [
   { value: "TIDAK", label: "Belum dihubungi" },
   { value: "IYA", label: "Sudah dihubungi" },
];

export default function Filter({ search, setSearch, handleSearch, params, setParams, optionsPeriode, optionsJenisProgram }: FilterProps) {
   return (
      <div className="row mb-2 gap-y-2">
         <Combobox
            col="4"
            placeholder="Semua periode"
            options={optionsPeriode}
            value={params.id_periode_pendaftaran}
            // Jenis program bergantung pada periode, jadi dikosongkan saat periode berganti.
            onChange={(value) => setParams((prev) => ({ ...prev, id_periode_pendaftaran: value, id_jenis_program: "" }))}
         />
         <Combobox
            col="4"
            placeholder="Semua jenis program"
            options={optionsJenisProgram}
            value={params.id_jenis_program}
            onChange={(value) => setParams((prev) => ({ ...prev, id_jenis_program: value }))}
         />
         <Combobox
            col="4"
            placeholder="Semua status"
            options={optionsStatus}
            value={params.status}
            onChange={(value) => setParams((prev) => ({ ...prev, status: value }))}
         />
         <Combobox
            col="4"
            placeholder="Semua item"
            options={optionsKurang}
            value={params.kurang}
            onChange={(value) => setParams((prev) => ({ ...prev, kurang: value }))}
         />
         <Combobox
            col="4"
            placeholder="Semua status kontak"
            options={optionsDihubungi}
            value={params.sudah_dihubungi}
            onChange={(value) => setParams((prev) => ({ ...prev, sudah_dihubungi: value }))}
         />
         <div className="col-12 col-md-4">
            <InputGroup>
               <InputGroupAddon>
                  <Search aria-hidden="true" />
               </InputGroupAddon>
               <InputGroupInput
                  placeholder="Cari nama, kode, atau NIK..."
                  aria-label="Cari pendaftar"
                  maxLength={100}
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
