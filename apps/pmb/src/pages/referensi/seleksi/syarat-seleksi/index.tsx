import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { enumToLabel, formatNumber } from "@/lib/utils";
import { BoneSuspense } from "boneyard-js/react";
import { motion, useReducedMotion } from "framer-motion";
import { ClipboardCheck, ExternalLink, Plus } from "lucide-react";
import { lazy, useState } from "react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, type Params, type SyaratSeleksiRow } from "./utils";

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
            title="Syarat Seleksi"
            endpoint={endpoint}
            columns={columns}
            params={params}
            searchNode={
               <BoneSuspense name="referensi_seleksi_syarat_seleksi_filter">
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
   defineColumns<SyaratSeleksiRow>()([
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
         header: "kode",
         accessorKey: "kode",
         cell: ({ getValue }) => <span className="font-mono text-sm font-medium">{String(getValue() ?? "-")}</span>,
         meta: {
            className: "w-28",
         },
      },
      {
         header: "syarat seleksi",
         accessorKey: "nama",
         cell: ({ getValue }) => (
            <div className="flex items-center gap-3">
               <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <ClipboardCheck className="size-4" aria-hidden="true" />
               </span>
               <span className="font-medium text-foreground">{String(getValue() ?? "-")}</span>
            </div>
         ),
      },
      {
         header: "kelompok",
         accessorKey: "kelompok_syarat.nama",
         cell: ({ getValue }) => {
            const value = getValue();

            return value ? <Badge variant="outline">{String(value)}</Badge> : <span className="text-muted-foreground">-</span>;
         },
      },
      {
         header: "detail syarat",
         accessorKey: "detail",
         cell: ({ row }) => {
            const detail = row.original.detail ?? [];

            if (detail.length === 0) {
               return <span className="text-muted-foreground">-</span>;
            }

            return (
               <ul className="min-w-48 space-y-1 text-sm">
                  {detail.map((item) => (
                     <li key={item.id} className="flex items-start justify-between gap-3">
                        <span className="whitespace-normal">{item.nama}</span>
                        <span className="shrink-0 tabular-nums text-muted-foreground">{formatNumber(item.poin)}</span>
                     </li>
                  ))}
               </ul>
            );
         },
      },
      {
         header: "tipe",
         accessorKey: "tipe_syarat",
         cell: ({ getValue }) => <Badge variant="secondary">{enumToLabel(String(getValue() ?? ""))}</Badge>,
      },
      {
         header: "poin",
         accessorKey: "poin",
         cell: ({ getValue }) => <span className="tabular-nums">{formatNumber(getValue() as number | string | null)}</span>,
         meta: {
            className: "w-20 text-right",
         },
      },
      {
         header: "template",
         accessorKey: "link_file_template",
         cell: ({ row }) => {
            const { link_file_template, file_template } = row.original;

            if (!link_file_template) {
               return <span className="text-muted-foreground">-</span>;
            }

            return (
               <a
                  href={link_file_template}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex max-w-48 items-center gap-1 text-sm text-primary hover:underline"
                  title={file_template ?? undefined}
               >
                  <span className="truncate">{file_template || "Lihat berkas"}</span>
                  <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
               </a>
            );
         },
      },
   ]);
