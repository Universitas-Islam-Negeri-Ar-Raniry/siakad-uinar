import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { enumToLabel } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "./utils";
import type { JenisProgram } from "@/lib/types/jenis_program";

export default function Index() {
   const shouldReduceMotion = useReducedMotion();

   return (
      <PageTransition>
         <CardTable
            title="Jenis Program"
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
   defineColumns<JenisProgram>()([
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
            className: "w-32",
         },
      },
      {
         header: "jenis program",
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
         header: "IPC",
         accessorKey: "ipc",
         cell: ({ getValue }) => {
            const value = String(getValue() ?? "");

            return <Badge variant={value === iya_tidak.IYA ? "default" : "outline"}>{enumToLabel(value)}</Badge>;
         },
         meta: {
            className: "w-28 text-center",
         },
      },
   ]);
