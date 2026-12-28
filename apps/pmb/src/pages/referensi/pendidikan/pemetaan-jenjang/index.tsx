import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { defineColumns } from "@/lib/define-columns";
import { BoneSuspense } from "boneyard-js/react";
import { GraduationCap } from "lucide-react";
import { lazy, useState } from "react";
import { defaultParams, endpoint, type Params, type PemetaanJenjang } from "./utils";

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
            title="Pemetaan Jenjang"
            endpoint={endpoint}
            columns={columns}
            params={params}
            searchNode={
               <BoneSuspense name="referensi_pendidikan_pemetaan_jenjang_filter">
                  <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={setParams} />
               </BoneSuspense>
            }
         />
      </PageTransition>
   );
}

const columns = defineColumns<PemetaanJenjang>()([
   {
      header: "aksi",
      accessorKey: "id",
      cell: ({ getValue }) => <DataTableAction url={endpoint} id={String(getValue())} useDetail={false} useDelete={false} />,
      meta: {
         className: "w-20 text-center",
      },
   },
   {
      header: "tingkat studi",
      accessorKey: "jenjang",
      cell: ({ row }) => (
         <div className="flex items-center gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
               <GraduationCap className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
               <p className="font-medium text-foreground">{row.original.jenjang}</p>
               {row.original.keterangan && <p className="text-xs text-muted-foreground">{row.original.keterangan}</p>}
            </div>
         </div>
      ),
   },
   {
      id: "jenjang_pend",
      header: "jenjang pendidikan asal yang diterima",
      cell: ({ row }) => {
         const items = row.original.tingkat_pend_jenjang_pend;
         if (items.length === 0) return <span className="text-sm text-muted-foreground">Belum dipetakan</span>;

         return (
            <div className="flex flex-wrap gap-1.5">
               {items.map(({ jenjang_pend }) => (
                  <Badge key={jenjang_pend.id} variant="secondary">
                     {jenjang_pend.nama}
                  </Badge>
               ))}
            </div>
         );
      },
   },
]);
