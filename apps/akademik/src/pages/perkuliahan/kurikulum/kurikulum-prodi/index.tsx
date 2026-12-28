import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { KurikulumProdi } from "@/lib/types/kurikulum_prodi";
import { joinNullable } from "@/lib/utils";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "./utils";
import { lazy, useState } from "react";
import { StatusOBEBadge } from "@/components/status-obe-badge";
import { BoneSuspense } from "boneyard-js/react";

type KurikulumProdiRow = KurikulumProdi & {
   sks_wajib: number;
   sks_pilihan: number;
};

const Filter = lazy(() => import("./component/filter"));

const columns = (onDelete: (id: string) => void) =>
   defineColumns<KurikulumProdiRow>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<KurikulumProdiRow, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} />;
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
         accessorKey: "program_studi.kode",
         header: "kode prodi",
      },
      {
         header: "nama program studi",
         cell: ({ row }) => {
            const { original } = row;
            return joinNullable(original.program_studi.tingkat_pend.jenjang, original.program_studi.nama);
         },
      },
      {
         header: "jenis",
         cell: ({ row }) => {
            const { original } = row;
            return <StatusOBEBadge status={original.jenis} />;
         },
         meta: {
            className: "text-center",
         },
      },
      {
         header: "distribusi sks",
         meta: {
            className: "text-center",
         },
         columns: [
            {
               header: "wajib",
               accessorKey: "sks_wajib",
               meta: {
                  className: "text-center",
               },
            },
            {
               header: "pilihan",
               accessorKey: "sks_pilihan",
               meta: {
                  className: "text-center",
               },
            },
            {
               header: "total",
               cell: ({ row }) => {
                  const { original } = row;
                  return original.sks_wajib + original.sks_pilihan;
               },
               meta: {
                  className: "text-center",
               },
            },
         ],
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
         title="Kurikulum Program Studi"
         endpoint={endpoint}
         columns={columns}
         params={params}
         cardAction={
            <Button asChild>
               <Link to={`${endpoint}/forms`}>
                  <Plus /> Tambah
               </Link>
            </Button>
         }
         searchNode={
            <BoneSuspense name="perkuliahan_kurikulum_kurikulum_prodi_filter">
               <Filter
                  endpoint={endpoint}
                  search={search}
                  setSearch={setSearch}
                  handleSearch={handleSearch}
                  params={params}
                  setParams={setParams}
               />
            </BoneSuspense>
         }
      />
   );
}
