import CardTable from "@/components/card-table";
import { endpoint, hari, type Params } from "./utils";
import type { RuangKuliah } from "@/lib/types/ruang_kuliah";
import { defineColumns } from "@/lib/define-columns";
import { lazy, useState } from "react";
import { BoneSuspense } from "boneyard-js/react";

const Filter = lazy(() => import("./component/filter"));

const columns = defineColumns<RuangKuliah>()([
   {
      header: "kode",
      accessorKey: "kode",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "nama",
      accessorKey: "nama",
   },
   {
      header: "fakultas",
      accessorKey: "fakultas.nama",
   },
   {
      header: "program studi",
      accessorKey: "program_studi.nama",
   },
   {
      header: "penggunaan",
      meta: { className: "text-center" },
      columns: hari.map((item) => ({
         header: item.label,
         accessorKey: `penggunaan.${item.key}`,
         meta: { className: "text-center" },
      })),
   },
]);

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Params>({
      search: "",
      id_periode: "",
      id_fakultas: "",
      id_program_studi: "",
   });

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search }));
   };

   return (
      <CardTable
         title="Rekap Penggunaan Ruang Kuliah"
         endpoint={endpoint}
         columns={columns}
         params={params}
         searchNode={
            <BoneSuspense name="perkuliahan_kelas_rekap_penggunaan_ruang">
               <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={setParams} />
            </BoneSuspense>
         }
      />
   );
}
