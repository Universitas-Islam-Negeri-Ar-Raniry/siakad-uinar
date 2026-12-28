import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Search } from "lucide-react";
import { optionsFilterAktif, optionsFilterBayarFormulir, optionsFilterFinalisasi, optionsFilterVerifikasiBerkas, type FilterParams, type OptionItem } from "../utils";

interface FilterProps extends FilterParams {
   optionsPeriodePendaftaran: OptionItem[];
   optionsJenisProgram: OptionItem[];
}

export default function Filter({
   search,
   setSearch,
   handleSearch,
   params,
   setParams,
   optionsPeriodePendaftaran,
   optionsJenisProgram,
}: FilterProps) {
   return (
      <div className="row mb-2 gap-y-2">
         <div className="col-12 col-md-3">
            <InputGroup>
               <InputGroupAddon>
                  <Search aria-hidden="true" />
               </InputGroupAddon>
               <InputGroupInput
                  placeholder="Cari nama, kode, NIK, NISN, atau email..."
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
         <Combobox
            col="3"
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
         <Combobox
            col="2"
            placeholder="Semua jenis program"
            options={optionsJenisProgram}
            value={params.id_jenis_program || ""}
            onChange={(value) =>
               setParams((prev) => ({
                  ...prev,
                  id_jenis_program: value,
               }))
            }
         />
         <Combobox
            col="2"
            placeholder="Semua status"
            options={optionsFilterAktif}
            value={params.aktif || ""}
            onChange={(value) =>
               setParams((prev) => ({
                  ...prev,
                  aktif: value,
               }))
            }
         />
         <Combobox
            col="2"
            placeholder="Semua finalisasi"
            options={optionsFilterFinalisasi}
            value={params.finalisasi_data || ""}
            onChange={(value) =>
               setParams((prev) => ({
                  ...prev,
                  finalisasi_data: value,
               }))
            }
         />
         <Combobox
            col="2"
            placeholder="Semua bayar formulir"
            options={optionsFilterBayarFormulir}
            value={params.status_bayar_formulir || ""}
            onChange={(value) =>
               setParams((prev) => ({
                  ...prev,
                  status_bayar_formulir: value,
               }))
            }
         />
         <Combobox
            col="2"
            placeholder="Semua verifikasi berkas"
            options={optionsFilterVerifikasiBerkas}
            value={params.status_verifikasi_berkas || ""}
            onChange={(value) =>
               setParams((prev) => ({
                  ...prev,
                  status_verifikasi_berkas: value,
               }))
            }
         />
      </div>
   );
}
