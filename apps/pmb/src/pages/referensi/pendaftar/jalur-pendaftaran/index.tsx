import CardTable from "@/components/card-table";
import type { DataTableGroupBy } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { BoneSuspense } from "boneyard-js/react";
import { motion, useReducedMotion } from "framer-motion";
import { Plus, Route } from "lucide-react";
import { lazy, useState } from "react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, type Params } from "./utils";
import type { JalurPendaftaran } from "@/lib/types/jalur_pendaftaran";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
   const shouldReduceMotion = useReducedMotion();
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
            title="Jalur Pendaftaran"
            endpoint={endpoint}
            columns={columns}
            groupBy={groupBy}
            params={params}
            searchNode={
               <BoneSuspense name="referensi_jalur_pendaftaran_filter">
                  <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={setParams} />
               </BoneSuspense>
            }
            cardAction={
               <motion.div
                  whileHover={shouldReduceMotion ? undefined : { y: -1 }}
                  whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
               >
                  <Button asChild>
                     <Link to={`${endpoint}/forms`}>
                        <Plus /> Tambah
                     </Link>
                  </Button>
               </motion.div>
            }
         />
      </PageTransition>
   );
}

const groupBy: DataTableGroupBy<JalurPendaftaran> = {
   getKey: (row) => row.id_jenis_pendaftaran,
   renderHeader: (rows) => (
      <div className="flex items-center gap-2">
         <span className="font-semibold text-foreground">{rows[0]?.jenis_pendaftaran?.nama ?? "Tanpa jenis pendaftaran"}</span>
         <span className="text-xs text-muted-foreground">({rows.length} jalur)</span>
      </div>
   ),
};

const columns = (onDelete: (id: string) => void) =>
   defineColumns<JalurPendaftaran>()([
      {
         header: "aksi",
         accessorKey: "id",
         cell: ({ getValue }) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         header: "jalur pendaftaran",
         accessorKey: "nama",
         cell: ({ row }) => {
            const { nama, keterangan } = row.original;

            return (
               <div className="flex items-start gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                     <Route className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                     <p className="font-medium text-foreground">{nama}</p>
                     {keterangan && <p className="line-clamp-1 text-xs text-muted-foreground">{keterangan}</p>}
                  </div>
               </div>
            );
         },
      },
      {
         header: "jalur masuk",
         accessorKey: "jalur_masuk.nama",
         cell: ({ getValue }) => <Badge variant="secondary">{String(getValue() ?? "-")}</Badge>,
      },
   ]);
