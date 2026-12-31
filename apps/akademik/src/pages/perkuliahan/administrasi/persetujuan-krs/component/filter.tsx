import Combobox from "@/components/forms/combobox";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { joinNullable } from "@/lib/utils";
import { endpoint, type ContentOptions, type FilterParams } from "../utils";

// Combobox tidak bisa dikosongkan, jadi "Semua ..." menjadi pilihan tersendiri.
const optionsStatus = [
   { value: "", label: "Semua Status" },
   { value: "PENGAJUAN", label: "Menunggu Persetujuan" },
   { value: "DISETUJUI", label: "Disetujui" },
   { value: "DRAFT", label: "Draft" },
];

export default function Filter({ search, setSearch, handleSearch, params, setParams }: Readonly<FilterParams>) {
   const { content } = useGetQueryDetail<ContentOptions>({ endpoint, id: "options" });

   const optionsProdi = [
      { value: "", label: "Semua Program Studi" },
      ...(content.program_studi ?? []).map((item) => ({ value: item.id, label: joinNullable(item.tingkat_pend.jenjang, item.nama) })),
   ];
   const optionsAngkatan = [
      { value: "", label: "Semua Angkatan" },
      ...(content.angkatan ?? []).map((value) => ({ value, label: `Angkatan ${value}` })),
   ];

   return (
      <div className="row mb-2 gap-y-2">
         <div className="col-12 col-md-3">
            <InputGroup>
               <InputGroupInput
                  placeholder="Cari NIM atau nama..."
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
         <div className="col-12 col-md-4">
            <Combobox
               placeholder="Program Studi"
               options={optionsProdi}
               value={params.id_prodi}
               onChange={(value) => setParams((prev) => ({ ...prev, id_prodi: value }))}
            />
         </div>
         <div className="col-12 col-md-2">
            <Combobox
               placeholder="Angkatan"
               options={optionsAngkatan}
               value={params.angkatan}
               onChange={(value) => setParams((prev) => ({ ...prev, angkatan: value }))}
            />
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
