import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { defineColumns } from "@/lib/define-columns";
import { defaultParams, endpoint, type Params } from "./utils";
import type { StatusSemester } from "@/lib/types/status_semester";
import { joinNullable } from "@/lib/utils";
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
         title="Konversi Nilai"
         endpoint={endpoint}
         columns={columns}
         searchNode={
            <BoneSuspense name="perkuliahan_administrasi_konversi_nilai_filter">
               <Filter search={search} setSearch={setSearch} params={params} setParams={setParams} handleSearch={handleSearch} />
            </BoneSuspense>
         }
         params={params}
      />
   );
}

const columns = defineColumns<StatusSemester>()([
   {
      accessorKey: "id",
      cell: ({ getValue }) => {
         return <DataTableAction url={endpoint} id={String(getValue())} useEdit={false} useDelete={false} />;
      },
      meta: {
         className: "w-10 text-center",
      },
   },
   {
      accessorKey: "riwayat_pendidikan.nim",
      header: "nim",
   },
   {
      accessorKey: "riwayat_pendidikan.mahasiswa.nama_mahasiswa",
      header: "nama mahasiswa",
   },
   {
      header: "status semester",
      accessorKey: "status_mahasiswa.nama",
   },
   {
      header: "periode nilai",
      accessorKey: "periode.nama",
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
      header: "sks konversi",
      meta: { className: "text-center" },
   },
   {
      header: "sks krs",
      meta: { className: "text-center" },
   },
]);
