import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { enumToLabel } from "@/lib/utils";
import { motion, useReducedMotion } from "framer-motion";
import { ListChecks, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint, pengaturanFields } from "./utils";
import type { JenisSeleksi } from "@/lib/types/jenis_seleksi";

export default function Index() {
   const shouldReduceMotion = useReducedMotion();

   return (
      <PageTransition>
         <CardTable
            title="Jenis Seleksi"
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
   defineColumns<JenisSeleksi>()([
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
         header: "jenis seleksi",
         accessorKey: "nama",
         cell: ({ getValue }) => (
            <div className="flex items-center gap-3">
               <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <ListChecks className="size-4" aria-hidden="true" />
               </span>
               <span className="font-medium text-foreground">{String(getValue() ?? "-")}</span>
            </div>
         ),
      },
      {
         header: "kelulusan",
         accessorKey: "kelulusan",
         cell: ({ getValue }) => <Badge variant="secondary">{enumToLabel(String(getValue() ?? ""))}</Badge>,
      },
      ...kolomPengaturan.map(({ name, header }) => ({
         id: name,
         header,
         cell: ({ row }: { row: { original: JenisSeleksi } }) => <StatusBadge status={row.original[name]} />,
         meta: {
            className: "w-28 text-center",
         },
      })),
   ]);

const kolomPengaturan = [
   { name: "wajib_mengikuti", header: "wajib mengikuti" },
   { name: "menggunakan_ruangan", header: "menggunakan ruangan" },
   { name: "bebas_tes", header: "bebas tes" },
   { name: "cbt", header: "CBT" },
   { name: "upload_berkas", header: "upload berkas" },
] as const satisfies ReadonlyArray<{ name: (typeof pengaturanFields)[number]["name"]; header: string }>;
