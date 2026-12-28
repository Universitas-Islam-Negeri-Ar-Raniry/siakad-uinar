import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { JenisKeluar } from "@/lib/types/jenis_keluar";
import type { ProgramStudi } from "@/lib/types/program_studi";
import type { StatusMahasiswa } from "@/lib/types/status_mahasiswa";
import { joinNullable, useSelectOptions } from "@/lib/utils";
import type React from "react";
import Select from "@/components/forms/select";
import type { Fakultas } from "@/lib/types/fakultas";
import Combobox from "@/components/forms/combobox";
import { Skeleton } from "boneyard-js/react";

interface FilterParams {
   endpoint: string;
   search: string;
   setSearch: React.Dispatch<React.SetStateAction<string>>;
   handleSearch: () => void;
   params: Record<string, string>;
   setParams: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}

export default function Filter({ endpoint, search, setSearch, handleSearch, params, setParams }: FilterParams) {
   const { content, isLoading } = useGetQueryDetail<{
      program_studi: ProgramStudi[];
      angkatan: Record<string, string>[];
      status_mahasiswa: StatusMahasiswa[];
      jenis_keluar: JenisKeluar[];
      fakultas: Fakultas[];
   }>({
      endpoint,
      id: "options-sidebar-filter",
   });

   const optionsProgramStudi = useSelectOptions(
      content?.program_studi?.map((item) => ({
         value: String(item.id),
         label: joinNullable(item.tingkat_pend.jenjang, item.nama),
      })),
      "value",
      "label",
   );
   const optionsAngkatan = useSelectOptions(
      content?.angkatan?.map((item) => ({
         value: item.tahun,
         label: String(item.tahun),
      })),
      "value",
      "label",
   );
   const optionsStatusMahasiswa = useSelectOptions(content?.status_mahasiswa, "id", "nama");
   const optionsJenisKeluar = useSelectOptions(content?.jenis_keluar, "id", "nama");
   const optionsFakultas = useSelectOptions(content?.fakultas, "id", "nama");

   return (
      <Skeleton loading={isLoading} name="portal_mahasiswa_filter">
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
            <div className="col-12 col-md-3">
               <Combobox
                  placeholder="Fakultas"
                  options={optionsFakultas}
                  value={params.id_fakultas ? params.id_fakultas : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, id_fakultas: value }))}
               />
            </div>
            <div className="col-12 col-md-3">
               <Combobox
                  placeholder="Program Studi"
                  options={optionsProgramStudi}
                  value={params.id_program_studi ? params.id_program_studi : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, id_program_studi: value }))}
               />
            </div>
            <div className="col-12 col-md-2">
               <Combobox
                  placeholder="Angkatan"
                  options={optionsAngkatan}
                  value={params.angkatan ? params.angkatan : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, angkatan: value }))}
               />
            </div>
            <div className="col-12 col-md-2">
               <Select
                  name="status_mahasiswa"
                  placeholder="Status Mahasiswa"
                  options={[...optionsStatusMahasiswa, ...optionsJenisKeluar]}
                  value={params.status_mahasiswa ? params.status_mahasiswa : ""}
                  onChange={(value) => setParams((prev) => ({ ...prev, status_mahasiswa: value }))}
               />
            </div>
         </div>
      </Skeleton>
   );
}
