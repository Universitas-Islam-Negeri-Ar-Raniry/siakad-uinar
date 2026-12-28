import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { defineColumns } from "@/lib/define-columns";
import type { Wilayah } from "@/lib/types/wilayah";
import { BoneSuspense } from "boneyard-js/react";
import { MapPin } from "lucide-react";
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
            title="Kecamatan"
            endpoint={endpoint}
            columns={columns}
            params={params}
            searchNode={
               <BoneSuspense name="referensi_wilayah_kecamatan_filter">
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
         header: "kecamatan",
         accessorKey: "nama",
         cell: ({ getValue }) => (
            <div className="flex items-center gap-3">
               <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <MapPin className="size-4" aria-hidden="true" />
               </span>
               <p className="font-medium text-foreground">{String(getValue() ?? "") || "-"}</p>
            </div>
         ),
      },
      {
         header: "kabupaten/kota",
         accessorKey: "wilayah.nama",
         cell: ({ getValue }) => <span className="text-sm">{String(getValue() ?? "") || "-"}</span>,
      },
      {
         header: "provinsi",
         accessorKey: "wilayah.wilayah.nama",
         cell: ({ getValue }) => <span className="text-sm">{String(getValue() ?? "") || "-"}</span>,
      },
   ]);
