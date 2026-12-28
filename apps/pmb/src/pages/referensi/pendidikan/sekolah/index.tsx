import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { BoneSuspense } from "boneyard-js/react";
import { motion, useReducedMotion } from "framer-motion";
import { Plus, School } from "lucide-react";
import { lazy, useState } from "react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, labelKecamatan, type Params } from "./utils";
import type { Sekolah } from "@/lib/types/sekolah";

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
            title="Sekolah"
            endpoint={endpoint}
            columns={columns}
            params={params}
            searchNode={
               <BoneSuspense name="referensi_pendidikan_sekolah_filter">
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

const columns = (onDelete: (id: string) => void) =>
   defineColumns<Sekolah>()([
      {
         header: "aksi",
         accessorKey: "id",
         cell: ({ getValue }) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         header: "sekolah",
         accessorKey: "nama",
         cell: ({ row }) => {
            const { nama, npsn } = row.original;

            return (
               <div className="flex items-start gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                     <School className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                     <p className="font-medium text-foreground">{nama}</p>
                     <p className="text-xs text-muted-foreground">NPSN {npsn}</p>
                  </div>
               </div>
            );
         },
      },
      {
         header: "jenis sekolah",
         accessorKey: "jenis_sekolah.nama",
         cell: ({ getValue }) => <Badge variant="secondary">{String(getValue() ?? "-")}</Badge>,
      },
      {
         header: "wilayah",
         accessorKey: "wilayah.nama",
         cell: ({ row }) => <span className="text-sm">{labelKecamatan(row.original.wilayah) || "-"}</span>,
      },
      {
         header: "akreditasi",
         accessorKey: "akreditasi",
         cell: ({ getValue }) => {
            const akreditasi = getValue();
            return akreditasi ? <Badge variant="outline">{String(akreditasi)}</Badge> : "-";
         },
         meta: {
            className: "text-center",
         },
      },
   ]);
