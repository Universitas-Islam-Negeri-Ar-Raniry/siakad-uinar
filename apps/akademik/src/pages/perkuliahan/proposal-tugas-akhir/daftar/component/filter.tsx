import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { status_proposal_tugas_akhir } from "@/lib/types/status_proposal_tugas_akhir";
import { enumToLabel } from "@/lib/utils";
import type { FilterParams } from "../utils";

const { DIAJUKAN, AKTIF, REVISI, DITOLAK } = status_proposal_tugas_akhir;

// Combobox tidak bisa dikosongkan, jadi "Semua Status" menjadi pilihan tersendiri.
const optionsStatus = [
   { value: "", label: "Semua Status" },
   ...[DIAJUKAN, REVISI, DITOLAK, AKTIF].map((value) => ({ value, label: enumToLabel(value) })),
];

export default function Filter({ search, setSearch, handleSearch, params, setParams }: Readonly<FilterParams>) {
   return (
      <div className="row mb-2 gap-y-2">
         <div className="col-12 col-md-4">
            <InputGroup>
               <InputGroupInput
                  placeholder="Cari NIM, nama, judul, atau topik..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
               />
               <InputGroupAddon align="inline-end">
                  <InputGroupButton variant="secondary" onClick={handleSearch}>
                     Cari
                  </InputGroupButton>
               </InputGroupAddon>
            </InputGroup>
         </div>
         <div className="col-12 col-md-3">
            <Combobox
               placeholder="Status"
               options={optionsStatus}
               value={params.status}
               onChange={(value) => setParams((prev) => ({ ...prev, status: value }))}
            />
         </div>
      </div>
   );
}
