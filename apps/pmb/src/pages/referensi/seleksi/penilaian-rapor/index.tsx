import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { motion, useReducedMotion } from "framer-motion";
import { NotebookPen, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint, type PenilaianRaporRow } from "./utils";

export default function Index() {
   const shouldReduceMotion = useReducedMotion();

   return (
      <PageTransition>
         <CardTable
            title="Penilaian Rapor"
            endpoint={endpoint}
            columns={columns}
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
   defineColumns<PenilaianRaporRow>()([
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
         header: "kode",
         accessorKey: "kode",
         cell: ({ getValue }) => <span className="font-mono text-sm font-medium">{String(getValue() ?? "-")}</span>,
         meta: {
            className: "w-28",
         },
      },
      {
         header: "penilaian rapor",
         accessorKey: "nama",
         cell: ({ row }) => (
            <div className="flex items-start gap-3">
               <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <NotebookPen className="size-4" aria-hidden="true" />
               </span>
               <div className="min-w-0">
                  <p className="font-medium text-foreground">{row.original.nama}</p>
                  {row.original.keterangan && (
                     <p className="line-clamp-2 text-xs whitespace-normal text-muted-foreground">{row.original.keterangan}</p>
                  )}
               </div>
            </div>
         ),
      },
      {
         header: "jenis",
         accessorKey: "jenis_penilaian_rapor.nama",
         cell: ({ getValue }) => {
            const value = getValue();

            return value ? <Badge variant="secondary">{String(value)}</Badge> : <span className="text-muted-foreground">-</span>;
         },
      },
      {
         header: "mata pelajaran",
         accessorKey: "mata_pelajaran_seleksi.nama",
         cell: ({ getValue }) => {
            const value = getValue();

            return value ? <Badge variant="outline">{String(value)}</Badge> : <span className="text-muted-foreground">-</span>;
         },
      },
   ]);
