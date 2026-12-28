import CardTable from "@/components/card-table";
import type { DataTableGroupBy } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { formatNumber, formatTanggalID, joinNullable } from "@/lib/utils";
import { BoneSuspense } from "boneyard-js/react";
import { ArrowUpRight } from "lucide-react";
import { lazy, useState } from "react";
import { Link } from "react-router-dom";
import EditDialog from "./component/edit-dialog";
import { RuangJadwal } from "../periode-pendaftaran/detail/[id]/component/jadwal-seleksi";
import { formatJadwal } from "./component/format-jadwal";
import { useFormOptions } from "./component/use-form-options";
import { defaultParams, endpoint, periodePendaftaranEndpoint, type Params, type SeleksiRow } from "./utils";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Params>(defaultParams);

   const { optionsPeriodePendaftaran, optionsJenisSeleksi, optionsJenisProgramByPeriode } = useFormOptions();

   const handleSearch = () => {
      setParams((prev) => ({
         ...prev,
         search: search.trim(),
      }));
   };

   return (
      <PageTransition>
         <CardTable
            title="Seleksi Pendaftaran"
            endpoint={endpoint}
            columns={columns}
            params={params}
            groupBy={groupBy}
            getRowId={(row) => row.id}
            searchNode={
               <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                     Jadwal seleksi per jenis program dari semua periode. Jadwal baru ditambahkan dari tab Jadwal Seleksi di detail periode
                     pendaftaran; di sini waktu dan ruangnya bisa diubah.
                  </p>
                  <BoneSuspense name="pengaturan_seleksi_pendaftaran_filter">
                     <Filter
                        search={search}
                        setSearch={setSearch}
                        handleSearch={handleSearch}
                        params={params}
                        setParams={setParams}
                        optionsPeriodePendaftaran={optionsPeriodePendaftaran}
                        optionsJenisSeleksi={optionsJenisSeleksi}
                        optionsJenisProgram={optionsJenisProgramByPeriode.get(params.id_periode_pendaftaran) ?? []}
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

/** Baris dikelompokkan per periode pendaftaran; API sudah mengurutkan data per periode, urutan seleksi, lalu jenis program. */
const groupBy: DataTableGroupBy<SeleksiRow> = {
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
   defineColumns<SeleksiRow>()([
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
         cell: ({ row }) => row.original.jenis_program_periode_pendaftaran?.jenis_program?.nama ?? <span className="text-muted-foreground">-</span>,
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
      {
         id: "persentase",
         header: "persentase",
         cell: ({ row }) => <span className="tabular-nums">{formatNumber(row.original.seleksi_pendaftaran?.persentase ?? 0)}%</span>,
         meta: { className: "w-28 text-right" },
      },
   ]);
