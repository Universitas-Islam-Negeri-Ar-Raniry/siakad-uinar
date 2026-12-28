import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { formatNumber } from "@/lib/utils";
import { BoneSuspense } from "boneyard-js/react";
import { motion, useReducedMotion } from "framer-motion";
import { DoorOpen, Plus, Users } from "lucide-react";
import { lazy, useState } from "react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, labelProgramStudi, type Params } from "./utils";
import type { RuangKuliah } from "@/lib/types/ruang_kuliah";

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
            title="Ruang Kuliah"
            endpoint={endpoint}
            columns={columns}
            params={params}
            searchNode={
               <BoneSuspense name="referensi_pelengkap_ruang_filter">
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
   defineColumns<RuangKuliah>()([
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
         header: "ruang",
         accessorKey: "nama",
         cell: ({ row }) => {
            const { kode, nama, keterangan } = row.original;

            return (
               <div className="flex items-start gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                     <DoorOpen className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                     <p className="font-medium text-foreground">{nama || kode}</p>
                     <p className="text-xs text-muted-foreground">
                        Kode {kode}
                        {keterangan ? ` · ${keterangan}` : ""}
                     </p>
                  </div>
               </div>
            );
         },
      },
      {
         header: "fakultas",
         accessorKey: "fakultas.nama",
         cell: ({ getValue }) => <span className="text-sm">{String(getValue() ?? "-")}</span>,
      },
      {
         header: "program studi",
         accessorKey: "program_studi.nama",
         cell: ({ row }) => {
            const prodi = row.original.program_studi;
            return prodi ? <Badge variant="secondary">{labelProgramStudi(prodi)}</Badge> : "-";
         },
      },
      {
         header: "kapasitas",
         accessorKey: "kapasitas",
         cell: ({ getValue }) => (
            <Badge variant="outline" className="gap-1">
               <Users className="size-3" aria-hidden="true" />
               {formatNumber(getValue() as number | string | null)}
            </Badge>
         ),
         meta: {
            className: "text-center",
         },
      },
   ]);
