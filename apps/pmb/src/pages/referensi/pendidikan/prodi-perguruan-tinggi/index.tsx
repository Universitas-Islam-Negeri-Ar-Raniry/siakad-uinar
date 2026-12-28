import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { defineColumns } from "@/lib/define-columns";
import { BoneSuspense } from "boneyard-js/react";
import { GraduationCap } from "lucide-react";
import { lazy, useState } from "react";
import { defaultParams, endpoint, type Params } from "./utils";
import type { AllProdi } from "@/lib/types/all_prodi";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Params>(defaultParams);

   const handleSearch = () => {
      setParams((prev) => ({
         ...prev,
         search: search.trim(),
      }));
   };

   return (
      <PageTransition>
         <CardTable
            title="Prodi Perguruan Tinggi"
            endpoint={endpoint}
            columns={columns}
            params={params}
            searchNode={
               <BoneSuspense name="referensi_pendidikan_prodi_perguruan_tinggi_filter">
                  <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={setParams} />
               </BoneSuspense>
            }
         />
      </PageTransition>
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<AllProdi>()([
      {
         header: "aksi",
         accessorKey: "id_prodi",
         cell: ({ getValue }) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDelete={false} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         header: "program studi",
         accessorKey: "nama_program_studi",
         cell: ({ row }) => {
            const { nama_program_studi, kode_program_studi } = row.original;

            return (
               <div className="flex items-start gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                     <GraduationCap className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                     <p className="font-medium text-foreground">{nama_program_studi || "-"}</p>
                     {kode_program_studi && <p className="font-mono text-xs text-muted-foreground">{kode_program_studi}</p>}
                  </div>
               </div>
            );
         },
      },
      {
         header: "jenjang",
         accessorKey: "nama_jenjang_pendidikan",
         cell: ({ getValue }) => {
            const jenjang = String(getValue() ?? "");
            return jenjang ? <Badge variant="secondary">{jenjang}</Badge> : "-";
         },
         meta: {
            className: "text-center",
         },
      },
      {
         header: "perguruan tinggi",
         accessorKey: "nama_perguruan_tinggi",
         cell: ({ getValue }) => <span className="text-sm">{String(getValue() ?? "") || "-"}</span>,
      },
      {
         header: "status",
         accessorKey: "status",
         cell: ({ getValue }) => {
            const status = String(getValue() ?? "");
            return status ? <Badge variant="outline">{status}</Badge> : "-";
         },
         meta: {
            className: "text-center",
         },
      },
   ]);
