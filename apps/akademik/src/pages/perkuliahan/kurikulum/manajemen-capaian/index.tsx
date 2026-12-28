import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { ManajemenCapaian } from "@/lib/types/manajemen_capaian";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, type Params } from "./utils";
import { getProgressBadgeClass, joinNullable } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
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
         title="Manajemen Capaian"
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
            <BoneSuspense name="perkuliahan_kurikulum_manajemen_capaian_filter">
               <Filter search={search} setSearch={setSearch} params={params} setParams={setParams} handleSearch={handleSearch} />
            </BoneSuspense>
         }
         params={params}
      />
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<ManajemenCapaian>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<ManajemenCapaian, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useEdit={false} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         accessorKey: "tahun_kurikulum.tahun",
         header: "kurikulum",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "program studi",
         cell: ({ row }: CellContext<ManajemenCapaian, unknown>) => {
            const { original } = row;
            return joinNullable(original.program_studi.tingkat_pend.jenjang, original.program_studi.nama);
         },
      },
      {
         accessorKey: "program_studi.pejabat_program_studi.nama_ketua",
         header: "ketua",
      },
      {
         accessorKey: "program_studi.pejabat_program_studi.nama_sekretaris",
         header: "sekretaris",
      },
      {
         header: "status pengisian",
         meta: {
            className: "text-center",
         },
         columns: [
            {
               accessorKey: "_count.manajemen_pl",
               header: "pl",
               meta: {
                  className: "text-center",
               },
            },
            {
               accessorKey: "_count.manajemen_cpl",
               header: "cpl",
               meta: {
                  className: "text-center",
               },
            },
            {
               accessorKey: "persentase_pl_cpl",
               header: "pl -> cpl",
               meta: {
                  className: "text-center",
               },
               cell: ({ getValue }: CellContext<ManajemenCapaian, unknown>) => {
                  const value = Number(getValue());
                  return <Badge className={getProgressBadgeClass(value)}>{value}%</Badge>;
               },
            },
            {
               accessorKey: "persentase_cpl_mk",
               header: "cpl -> mk",
               meta: {
                  className: "text-center",
               },
               cell: ({ getValue }: CellContext<ManajemenCapaian, unknown>) => {
                  const value = Number(getValue());
                  return <Badge className={getProgressBadgeClass(value)}>{value}%</Badge>;
               },
            },
         ],
      },
   ]);
