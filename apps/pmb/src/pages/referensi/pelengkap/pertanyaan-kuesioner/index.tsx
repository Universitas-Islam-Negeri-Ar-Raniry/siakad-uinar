import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { enumToLabel } from "@/lib/utils";
import { BoneSuspense } from "boneyard-js/react";
import { motion, useReducedMotion } from "framer-motion";
import { MessageCircleQuestion, Plus } from "lucide-react";
import { lazy, useState } from "react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, labelPoin, type Params } from "./utils";
import type { KuesionerPmb } from "@/lib/types/kuesioner_pmb";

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
            title="Pertanyaan Kuesioner"
            endpoint={endpoint}
            columns={columns}
            params={params}
            searchNode={
               <BoneSuspense name="referensi_pelengkap_pertanyaan_kuesioner_filter">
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
   defineColumns<KuesionerPmb>()([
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
         header: "pertanyaan",
         accessorKey: "pertanyaan",
         cell: ({ row }) => {
            const { kode, pertanyaan } = row.original;

            return (
               <div className="flex items-start gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                     <MessageCircleQuestion className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                     <p className="line-clamp-2 font-medium whitespace-normal text-foreground">{pertanyaan}</p>
                     <p className="font-mono text-xs text-muted-foreground">{kode}</p>
                  </div>
               </div>
            );
         },
      },
      {
         header: "jenis",
         accessorKey: "jenis_pertanyaan",
         cell: ({ getValue }) => <Badge variant="secondary">{enumToLabel(String(getValue() ?? ""))}</Badge>,
      },
      {
         header: "wajib",
         accessorKey: "wajib",
         cell: ({ getValue }) => {
            const value = getValue();
            if (!value) return "-";

            return <Badge variant={value === iya_tidak.IYA ? "default" : "outline"}>{enumToLabel(String(value))}</Badge>;
         },
         meta: {
            className: "w-24 text-center",
         },
      },
      {
         header: "poin pertanyaan",
         accessorKey: "poin_pertanyaan",
         cell: ({ getValue }) => <span className="tabular-nums">{labelPoin(getValue() as number | string | null)}</span>,
         meta: {
            className: "text-center",
         },
      },
      {
         header: "poin jawaban",
         accessorKey: "poin_jawaban",
         cell: ({ getValue }) => <span className="tabular-nums">{labelPoin(getValue() as number | string | null)}</span>,
         meta: {
            className: "text-center",
         },
      },
   ]);
