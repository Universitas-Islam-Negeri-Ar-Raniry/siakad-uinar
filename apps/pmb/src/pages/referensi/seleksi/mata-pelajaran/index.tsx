import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { MataPelajaranSeleksi } from "@/lib/types/mata_pelajaran_seleksi";
import { formatNumber } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "./utils";

export default function Index() {
   const shouldReduceMotion = useReducedMotion();

   return (
      <PageTransition>
         <CardTable
            title="Mata Pelajaran"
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
   defineColumns<MataPelajaranSeleksi>()([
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
         header: "mata pelajaran",
         accessorKey: "nama",
         cell: ({ getValue }) => (
            <div className="flex items-center gap-3">
               <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <BookOpen className="size-4" aria-hidden="true" />
               </span>
               <span className="font-medium text-foreground">{String(getValue() ?? "-")}</span>
            </div>
         ),
      },
      {
         header: "minimal lulus",
         accessorKey: "min_lulus",
         cell: ({ getValue }) => {
            const value = getValue() as number | string | null | undefined;

            if (value === null || value === undefined || value === "") {
               return <Badge variant="outline">Tanpa batas</Badge>;
            }

            return <span className="tabular-nums font-medium">{formatNumber(value)}</span>;
         },
         meta: {
            className: "w-36 text-right",
         },
      },
   ]);
