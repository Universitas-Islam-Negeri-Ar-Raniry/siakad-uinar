import CardTable from "@/components/card-table";
import type { DataTableGroupBy } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { StatusBadge } from "@/components/status-badge";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { formatNumber, formatTanggalID, joinNullable } from "@/lib/utils";
import { BoneSuspense } from "boneyard-js/react";
import { ArrowUpRight } from "lucide-react";
import { lazy, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import EditDialog from "./component/edit-dialog";
import {
   defaultParams,
   endpoint,
   formatNamaProgramStudi,
   periodePendaftaranEndpoint,
   type ContentOptions,
   type OptionItem,
   type Params,
   type ProgramStudiRow,
} from "./utils";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Params>(defaultParams);

   const { content: contentOptions } = useGetQueryDetail<ContentOptions>({
      endpoint,
      id: "form-options",
   });

   // Label "periode · gelombang · jalur", mis. "2026/2027 Ganjil · Gelombang 1 · SNBP".
   const optionsPeriodePendaftaran = useMemo<OptionItem[]>(
      () =>
         (contentOptions?.periode_pendaftaran ?? []).map((item) => ({
            value: item.id,
            label: [item.periode?.nama, item.gelombang?.nama, item.jalur_pendaftaran?.nama].filter(Boolean).join(" · ") || item.id,
         })),
      [contentOptions?.periode_pendaftaran],
   );

   const handleSearch = () => {
      setParams((prev) => ({
         ...prev,
         search: search.trim(),
      }));
   };

   return (
      <PageTransition>
         <CardTable
            title="Program Studi"
            endpoint={endpoint}
            columns={columns}
            params={params}
            groupBy={groupBy}
            getRowId={(row) => row.id}
            searchNode={
               <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                     Program studi baru ditambahkan dari detail periode pendaftaran. Di sini kuota dan format NIM bisa diubah lintas
                     periode.
                  </p>
                  <BoneSuspense name="pengaturan_program_studi_filter">
                     <Filter
                        search={search}
                        setSearch={setSearch}
                        handleSearch={handleSearch}
                        params={params}
                        setParams={setParams}
                        optionsPeriodePendaftaran={optionsPeriodePendaftaran}
                     />
                  </BoneSuspense>
               </div>
            }
            cardAction={
               <Button asChild variant="outline">
                  <Link to={periodePendaftaranEndpoint}>Periode Pendaftaran</Link>
               </Button>
            }
         />
      </PageTransition>
   );
}

/** Baris dikelompokkan per periode pendaftaran; API sudah mengurutkan data per periode. */
const groupBy: DataTableGroupBy<ProgramStudiRow> = {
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
                  to={`${periodePendaftaranEndpoint}/detail/${periode.id}`}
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

/** Prefix NIM diikuti `*` sebanyak jumlah digit nomor urut, mis. prefix 261008 + 3 digit menjadi `261008***`. */
const formatNim = ({ prefix_nim, jumlah_urut_nim }: ProgramStudiRow) => {
   if (prefix_nim == null || prefix_nim === "") return <span className="text-muted-foreground">-</span>;

   const jumlah = Math.max(0, Math.trunc(Number(jumlah_urut_nim) || 0));

   return (
      <span className="font-mono tabular-nums">
         {String(prefix_nim)}
         <span className="text-muted-foreground">{"*".repeat(jumlah)}</span>
      </span>
   );
};

const columns = (onDelete: (id: string) => void) =>
   defineColumns<ProgramStudiRow>()([
      {
         header: "aksi",
         accessorKey: "id",
         cell: ({ row }) => (
            <DataTableAction
               url={endpoint}
               id={row.original.id}
               onDelete={onDelete}
               useDetail={false}
               customEditButton={<EditDialog row={row.original} />}
            />
         ),
         meta: {
            className: "w-24 text-center",
         },
      },
      {
         id: "program_studi",
         header: "program studi",
         cell: ({ row }) => (
            <div className="min-w-0">
               <div className="font-medium text-foreground">{formatNamaProgramStudi(row.original.program_studi)}</div>
               {row.original.program_studi?.kode && (
                  <div className="font-mono text-sm text-muted-foreground tabular-nums">{row.original.program_studi.kode}</div>
               )}
            </div>
         ),
         meta: { className: "whitespace-normal" },
      },
      {
         id: "jenis_program",
         header: "jenis program",
         cell: ({ row }) =>
            row.original.jenis_program_periode_pendaftaran?.jenis_program?.nama ?? <span className="text-muted-foreground">-</span>,
      },
      {
         id: "format_nim",
         header: "format nim",
         cell: ({ row }) => formatNim(row.original),
         meta: { className: "w-40 text-center" },
      },
      {
         header: "kuota",
         accessorKey: "kuota",
         cell: ({ getValue }) => {
            const value = getValue() as string | number | null;
            return value == null ? (
               <span className="text-muted-foreground">Tanpa batas</span>
            ) : (
               <span className="tabular-nums">{formatNumber(value)}</span>
            );
         },
         meta: { className: "w-32 text-right" },
      },
   ]);
