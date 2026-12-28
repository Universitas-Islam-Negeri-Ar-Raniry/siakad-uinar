import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";
import { defaultParams, endpoint, type Params } from "./utils";
import DialogTransfer from "./component/diaload-transfer";
import type { RiwayatPendidikan } from "@/lib/types/riwayat_pendidikan";
import { joinNullable } from "@/lib/utils";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { Eye, List } from "lucide-react";
import { Link } from "react-router-dom";
import { lazy, useState } from "react";
import { BoneSuspense } from "boneyard-js/react";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Params>(defaultParams);

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search }));
   };

   return (
      <CardTable
         title="Transfer Mahasiswa"
         endpoint={endpoint}
         columns={columns}
         cardAction={<DialogTransfer />}
         searchNode={
            <BoneSuspense name="perkuliahan_administrasi_transfer_mahasiswa_filter">
               <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} />
            </BoneSuspense>
         }
         params={params}
      />
   );
}

const columns = defineColumns<RiwayatPendidikan>()([
   {
      cell: ({ row }) => {
         const { original } = row;

         return (
            <DataTableAction
               useDelete={false}
               useEdit={false}
               customDetailButton={
                  <Button className="h-6" variant="outline" asChild>
                     <Link to={`/portal/mahasiswa/detail/${original.id}`} target="_blank">
                        <Eye />
                     </Link>
                  </Button>
               }
               customButton={
                  <Button variant="outline" asChild className="h-6">
                     <Link to={`${endpoint}/${original.id}`}>
                        <List />
                     </Link>
                  </Button>
               }
            />
         );
      },
   },
   {
      accessorKey: "nim",
      header: "nim",
      meta: {
         className: "text-center",
      },
   },
   {
      accessorKey: "mahasiswa.nama_mahasiswa",
      header: "nama",
   },
   {
      accessorKey: "periode.nama",
      header: "periode masuk",
   },
   {
      header: "program studi",
      cell: ({ row }) => {
         const { original } = row;
         return joinNullable(original?.program_studi?.tingkat_pend?.jenjang, original?.program_studi?.nama);
      },
   },
   {
      header: "jenis pindahan",
      accessorKey: "jenis_pendaftaran.nama",
   },
   {
      header: "pt asal",
      accessorKey: "all_pt.nama",
   },
   {
      header: "prodi asal",
      cell: ({ row }) => {
         const { original } = row;
         return joinNullable(original.all_prodi?.nama_jenjang_pendidikan, original.all_prodi?.nama_program_studi);
      },
   },
   {
      header: "sks diakui",
      accessorKey: "sks_diakui",
      meta: { className: "text-center" },
   },
]);
