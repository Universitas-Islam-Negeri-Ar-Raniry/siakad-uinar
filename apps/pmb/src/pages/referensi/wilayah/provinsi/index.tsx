import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { defineColumns } from "@/lib/define-columns";
import type { Wilayah } from "@/lib/types/wilayah";
import { BoneSuspense } from "boneyard-js/react";
import { MapIcon } from "lucide-react";
import { lazy, useState } from "react";
import { defaultParams, endpoint, type Params } from "./utils";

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
            title="Provinsi"
            endpoint={endpoint}
            columns={columns}
            params={params}
            searchNode={
               <BoneSuspense name="referensi_wilayah_provinsi_filter">
                  <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={setParams} />
               </BoneSuspense>
            }
         />
      </PageTransition>
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<Wilayah>()([
      {
         header: "aksi",
         accessorKey: "id",
         cell: ({ getValue }) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDelete={false} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         header: "kode",
         accessorKey: "id",
         id: "kode",
         cell: ({ getValue }) => (
            <Badge variant="secondary" className="font-mono">
               {String(getValue())}
            </Badge>
         ),
         meta: {
            className: "w-28 text-center",
         },
      },
      {
         header: "provinsi",
         accessorKey: "nama",
         cell: ({ getValue }) => (
            <div className="flex items-center gap-3">
               <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <MapIcon className="size-4" aria-hidden="true" />
               </span>
               <p className="font-medium text-foreground">{String(getValue() ?? "") || "-"}</p>
            </div>
         ),
      },
      {
         header: "negara",
         accessorKey: "negara.nama",
         cell: ({ getValue }) => <span className="text-sm">{String(getValue() ?? "") || "-"}</span>,
      },
   ]);
