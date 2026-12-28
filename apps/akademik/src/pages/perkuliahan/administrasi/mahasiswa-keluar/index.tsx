import CardTable from "@/components/card-table";
import { endpoint } from "./utils";
import { defineColumns } from "@/lib/define-columns";
import { joinNullable } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { lazy, useState } from "react";
import type { LulusDo } from "@/lib/types/lulus_do";
import { BoneSuspense } from "boneyard-js/react";

const Filter = lazy(() => import("./component/filter"));

const columns = defineColumns<LulusDo>()([
   {
      header: "nim",
      accessorKey: "riwayat_pendidikan.nim",
   },
   {
      header: "nama",
      accessorKey: "riwayat_pendidikan.mahasiswa.nama_mahasiswa",
   },
   {
      header: "program studi",
      cell: ({ row }) => {
         const { original } = row;
         return joinNullable(
            original.riwayat_pendidikan.program_studi.tingkat_pend.jenjang,
            original.riwayat_pendidikan.program_studi.nama,
         );
      },
   },
   {
      header: "status mahasiswa",
      accessorKey: "jenis_keluar.nama",
   },
   {
      header: "periode keluar",
      accessorKey: "periode.nama",
   },
]);

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Record<string, string>>({});

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search }));
   };

   return (
      <CardTable
         title="Mahasiswa Keluar"
         endpoint={endpoint}
         columns={columns}
         cardAction={
            <Button asChild>
               <Link to={`${endpoint}/forms`}>
                  <Plus /> Tambah
               </Link>
            </Button>
         }
         params={params}
         searchNode={
            <BoneSuspense name="perkuliahan_administrasi_mahasiswa_keluar_filter">
               <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={setParams} />
            </BoneSuspense>
         }
      />
   );
}
