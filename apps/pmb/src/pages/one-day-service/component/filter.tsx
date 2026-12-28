import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Search } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
   search: string;
   setSearch: (value: string) => void;
   onSearch: () => void;
   children?: ReactNode;
};

/** Pencarian untuk tab Pendaftar, Peserta Seleksi, dan Daftar Ulang; periode dipilih di atas halaman. `children` untuk filter khusus tab. */
export default function Filter({ search, setSearch, onSearch, children }: Readonly<Props>) {
   return (
      <div className="row mb-2 gap-y-2">
         <div className="col-12 col-md-4">
            <InputGroup>
               <InputGroupAddon>
                  <Search aria-hidden="true" />
               </InputGroupAddon>
               <InputGroupInput
                  placeholder="Cari nama, kode, NIK, handphone, atau email..."
                  aria-label="Cari pendaftar ODS"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => {
                     if (e.key === "Enter") onSearch();
                  }}
               />
               <InputGroupAddon align="inline-end">
                  <InputGroupButton variant="secondary" onClick={onSearch}>
                     Cari
                  </InputGroupButton>
               </InputGroupAddon>
            </InputGroup>
         </div>
         {children}
      </div>
   );
}
