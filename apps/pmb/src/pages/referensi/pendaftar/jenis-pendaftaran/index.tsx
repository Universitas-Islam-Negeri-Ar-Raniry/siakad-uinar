import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { motion, useReducedMotion } from "framer-motion";
import { ClipboardList, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "./utils";
import type { JenisPendaftaran } from "@/lib/types/jenis_pendaftaran";

export default function Index() {
   const shouldReduceMotion = useReducedMotion();

   return (
      <PageTransition>
         <CardTable
            title="Jenis Pendaftaran"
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
   defineColumns<JenisPendaftaran>()([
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
         id: "kode",
         header: "kode",
         accessorKey: "id",
         cell: ({ getValue }) => <span className="font-mono text-sm font-medium">{String(getValue() ?? "-")}</span>,
         meta: {
            className: "w-24",
         },
      },
      {
         header: "jenis pendaftaran",
         accessorKey: "nama",
         cell: ({ getValue }) => (
            <div className="flex items-center gap-3">
               <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <ClipboardList className="size-4" aria-hidden="true" />
               </span>
               <span className="font-medium text-foreground">{String(getValue() ?? "-")}</span>
            </div>
         ),
      },
   ]);
