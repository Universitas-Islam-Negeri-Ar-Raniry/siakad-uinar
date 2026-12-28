import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { enumToLabel, formatTanggalID, joinNullable } from "@/lib/utils";
import { BoneSuspense } from "boneyard-js/react";
import { motion, useReducedMotion } from "framer-motion";
import { CalendarRange, Plus } from "lucide-react";
import { lazy, useState } from "react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, type Params, type PeriodePendaftaranRow } from "./utils";

const Filter = lazy(() => import("./component/filter"));

const formatRentang = (mulai?: Date | string, akhir?: Date | string) =>
   `${formatTanggalID(mulai, "dd MMM yyyy")} – ${formatTanggalID(akhir, "dd MMM yyyy")}`;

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
            title="Periode Pendaftaran"
            endpoint={endpoint}
            columns={columns}
            params={params}
            searchNode={
               <BoneSuspense name="pengaturan_periode_pendaftaran_filter">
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
   defineColumns<PeriodePendaftaranRow>()([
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
         id: "periode",
         header: "periode",
         cell: ({ row }) => (
            <div className="flex items-center gap-3">
               <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                  <CalendarRange className="size-4" aria-hidden="true" />
               </span>
               <div className="min-w-0">
                  <div className="font-medium text-foreground">{row.original.periode?.nama ?? "-"}</div>
                  <div className="text-sm text-muted-foreground">{row.original.gelombang?.nama ?? "-"}</div>
               </div>
            </div>
         ),
      },
      {
         id: "jalur",
         header: "jalur pendaftaran",
         cell: ({ row }) => (
            <div className="min-w-0">
               <div className="text-foreground">{row.original.jalur_pendaftaran?.nama ?? "-"}</div>
               <div className="text-sm text-muted-foreground">
                  {joinNullable(row.original.tingkat_pend?.jenjang, row.original.sistem_kuliah?.nama) || "-"}
               </div>
            </div>
         ),
      },
      {
         id: "jadwal",
         header: "jadwal",
         cell: ({ row }) => (
            <dl className="grid min-w-56 grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
               <dt className="text-muted-foreground">Pendaftaran</dt>
               <dd className="tabular-nums">{formatRentang(row.original.tanggal_mulai, row.original.tanggal_berakhir)}</dd>
               <dt className="text-muted-foreground">Daftar ulang</dt>
               <dd className="tabular-nums">
                  {formatRentang(row.original.tanggal_awal_daftar_ulang, row.original.tanggal_akhir_daftar_ulang)}
               </dd>
            </dl>
         ),
      },
      {
         header: "proses seleksi",
         accessorKey: "proses_seleksi",
         cell: ({ getValue }) => {
            const value = String(getValue() ?? "");
            return <Badge variant="outline">{value === "ODS" ? "ODS" : enumToLabel(value)}</Badge>;
         },
      },
      {
         header: "status",
         accessorKey: "status",
         cell: ({ getValue }) => <StatusBadge status={String(getValue() ?? "")} />,
         meta: {
            className: "w-32 text-center",
         },
      },
   ]);
