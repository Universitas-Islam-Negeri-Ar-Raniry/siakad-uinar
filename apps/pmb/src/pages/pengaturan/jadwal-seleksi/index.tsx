import CardTable from "@/components/card-table";
import type { DataTableGroupBy } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { formatNumber, formatTanggalID, joinNullable } from "@/lib/utils";
import { BoneSuspense } from "boneyard-js/react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import { lazy, useState } from "react";
import { Link } from "react-router-dom";
import { RuangJadwal } from "../periode-pendaftaran/detail/[id]/component/jadwal-seleksi";
import { formatJadwal } from "../seleksi-pendaftaran/component/format-jadwal";
import { isiNilaiPath } from "@/pages/seleksi/pengisian-nilai/utils";
import { useFormOptions } from "./component/use-form-options";
import { defaultParams, endpoint, periodePendaftaranEndpoint, type JadwalSeleksiRow, type Params } from "./utils";

const Filter = lazy(() => import("../seleksi-pendaftaran/component/filter"));

export default function Index() {
   const shouldReduceMotion = useReducedMotion();
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Params>(defaultParams);

   const { optionsPeriodePendaftaran, optionsJenisSeleksi, optionsByPeriode } = useFormOptions();

   const handleSearch = () => {
      setParams((prev) => ({
         ...prev,
         search: search.trim(),
      }));
   };

   return (
      <PageTransition>
         <CardTable
            title="Jadwal Seleksi"
            endpoint={endpoint}
            columns={columns}
            params={params}
            groupBy={groupBy}
            getRowId={(row) => row.id}
            searchNode={
               <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                     Jadwal pelaksanaan tiap tahapan seleksi per jenis program, dari semua periode pendaftaran.
                  </p>
                  <BoneSuspense name="pengaturan_jadwal_seleksi_filter">
                     <Filter
                        search={search}
                        setSearch={setSearch}
                        handleSearch={handleSearch}
                        params={params}
                        setParams={setParams}
                        optionsPeriodePendaftaran={optionsPeriodePendaftaran}
                        optionsJenisSeleksi={optionsJenisSeleksi}
                        optionsJenisProgram={optionsByPeriode.get(params.id_periode_pendaftaran)?.jenisProgram ?? []}
                     />
                  </BoneSuspense>
               </div>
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

/** Baris dikelompokkan per periode pendaftaran; API sudah mengurutkan data per periode, urutan seleksi, lalu jenis program. */
const groupBy: DataTableGroupBy<JadwalSeleksiRow> = {
   getKey: (row) => row.id_periode_pendaftaran,
   renderHeader: (rows) => {
      const periode = rows[0]?.periode_pendaftaran;
      if (!periode) return <span className="text-muted-foreground">Periode tidak ditemukan</span>;

      return (
         <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
               <span className="font-medium text-foreground">{periode.periode?.nama ?? String(periode.id_periode)}</span>
               <span className="text-sm text-muted-foreground">
                  {joinNullable(periode.gelombang?.nama, periode.jalur_pendaftaran?.nama) || "-"}
               </span>
               <span className="text-sm text-muted-foreground tabular-nums">
                  {formatTanggalID(periode.tanggal_mulai, "dd MMM yyyy")} – {formatTanggalID(periode.tanggal_berakhir, "dd MMM yyyy")}
               </span>
            </div>
            <div className="flex items-center gap-2">
               <StatusBadge status={periode.status} />
               <Link
                  to={`${periodePendaftaranEndpoint}/detail/${periode.id}#jadwal-seleksi`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
               >
                  Buka periode
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
               </Link>
            </div>
         </div>
      );
   },
};

const columns = (onDelete: (id: string) => void) =>
   defineColumns<JadwalSeleksiRow>()([
      {
         header: "aksi",
         accessorKey: "id",
         cell: ({ row }) => (
            <div className="flex items-center justify-center gap-1">
               <Button variant="outline" size="sm" asChild>
                  <Link to={`${endpoint}/detail/${row.original.id}`}>Ruang &amp; Peserta</Link>
               </Button>
               <Button variant="outline" size="sm" asChild>
                  <Link to={isiNilaiPath(row.original.id)}>Nilai</Link>
               </Button>
               <DataTableAction url={endpoint} id={row.original.id} onDelete={onDelete} useDetail={false} />
            </div>
         ),
         meta: {
            className: "w-24 text-center",
         },
      },
      {
         id: "urutan",
         header: "urutan",
         cell: ({ row }) => <span className="tabular-nums">{formatNumber(row.original.seleksi_pendaftaran?.urutan ?? "")}</span>,
         meta: { className: "w-20 text-center" },
      },
      {
         id: "jenis_seleksi",
         header: "jenis seleksi",
         cell: ({ row }) => {
            const jenis = row.original.seleksi_pendaftaran?.jenis_seleksi;
            return (
               <div className="min-w-0">
                  <div className="font-medium text-foreground">{jenis?.nama ?? "-"}</div>
                  {jenis?.kode && <div className="font-mono text-sm text-muted-foreground">{jenis.kode}</div>}
               </div>
            );
         },
         meta: { className: "whitespace-normal" },
      },
      {
         id: "jenis_program",
         header: "jenis program",
         cell: ({ row }) =>
            row.original.jenis_program_periode_pendaftaran?.jenis_program?.nama ?? <span className="text-muted-foreground">-</span>,
         meta: { className: "whitespace-normal" },
      },
      {
         id: "jadwal",
         header: "jadwal",
         cell: ({ row }) => formatJadwal(row.original),
      },
      {
         id: "ruang",
         header: "ruang",
         cell: ({ row }) => <RuangJadwal row={row.original} />,
         meta: { className: "whitespace-normal" },
      },
   ]);
