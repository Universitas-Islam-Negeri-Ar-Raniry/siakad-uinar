import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { ProgramStudi } from "@/lib/types/program_studi";
import { joinNullable } from "@/lib/utils";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, type Params } from "./utils";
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
         title="Program Studi"
         endpoint={endpoint}
         columns={columns}
         cardAction={
            <Button asChild>
               <Link to={`${endpoint}/forms`}>
                  <Plus /> Tambah
               </Link>
            </Button>
         }
         searchNode={
            <BoneSuspense name="data_pelengkap_perguruan_tinggi_program_studi_filter">
               <Filter search={search} setSearch={setSearch} params={params} setParams={setParams} handleSearch={handleSearch} />
            </BoneSuspense>
         }
         params={params}
      />
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<ProgramStudi>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<ProgramStudi, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} />;
         },
         meta: {
            className: "w-25",
         },
      },
      {
         accessorKey: "kode",
         header: "kode",
      },
      {
         accessorKey: "nomor_urut",
         header: "nomor urut",
      },
      {
         header: "nama program studi",
         cell: ({ row }: CellContext<ProgramStudi, unknown>) => {
            const { original } = row;
            return joinNullable(original.tingkat_pend.jenjang, original.nama);
         },
      },
      {
         accessorKey: "nama_singkat",
         header: "singkatan",
      },
      {
         accessorKey: "pejabat_program_studi.nama_ketua",
         header: "ketua",
      },
      {
         accessorKey: "pejabat_program_studi.nama_sekretaris",
         header: "sekretaris",
      },
      {
         accessorKey: "fakultas.nama",
         header: "fakultas",
      },
   ]);
