import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { defineColumns } from "@/lib/define-columns";
import type { Penghasilan } from "@/lib/types/penghasilan";
import { BoneSuspense } from "boneyard-js/react";
import { Wallet } from "lucide-react";
import { lazy, useState } from "react";
import EditDialog from "./component/edit-dialog";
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
            title="Penghasilan"
            endpoint={endpoint}
            columns={columns}
            params={params}
            searchNode={
               <BoneSuspense name="referensi_biodata_penghasilan_filter">
                  <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={setParams} />
               </BoneSuspense>
            }
         />
      </PageTransition>
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<Penghasilan>()([
      {
         header: "aksi",
         accessorKey: "id",
         cell: ({ row }) => (
            <DataTableAction
               url={endpoint}
               id={String(row.original.id)}
               onDelete={onDelete}
               useDetail={false}
               useDelete={false}
               customEditButton={<EditDialog row={row.original} />}
            />
         ),
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         header: "penghasilan",
         accessorKey: "nama",
         cell: ({ getValue }) => (
            <div className="flex items-center gap-3">
               <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <Wallet className="size-4" aria-hidden="true" />
               </span>
               <p className="font-medium text-foreground">{String(getValue() ?? "") || "-"}</p>
            </div>
         ),
      },
   ]);
