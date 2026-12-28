import CardTable from "@/components/card-table";
import type { DataTableGroupBy } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { PageTransition } from "@/components/page-transition";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { enumToLabel, formatNumber, formatTanggalID, joinNullable } from "@/lib/utils";
import { BoneSuspense } from "boneyard-js/react";
import { ArrowUpRight, Check, Minus } from "lucide-react";
import { lazy, useState } from "react";
import { Link } from "react-router-dom";
import { KodeNama } from "../periode-pendaftaran/detail/[id]/component/shared";
import EditDialog from "./component/edit-dialog";
import { useFormOptions } from "./component/use-form-options";
import { defaultParams, endpoint, periodePendaftaranEndpoint, type Params, type SyaratSeleksiRow } from "./utils";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Params>(defaultParams);

   const { optionsPeriodePendaftaran, optionsJenisSyarat } = useFormOptions();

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
            groupBy={groupBy}
            getRowId={(row) => row.id}
            skeletonName="pengaturan_syarat_seleksi_table"
            searchNode={
               <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                     Syarat berkas pendaftaran dari semua periode. Syarat baru ditambahkan dari tab Syarat Pendaftaran di detail periode
                     pendaftaran; di sini status wajibnya bisa diubah.
                  </p>
                  <BoneSuspense name="pengaturan_syarat_seleksi_filter">
                     <Filter
                        search={search}
                        setSearch={setSearch}
                        handleSearch={handleSearch}
                        params={params}
                        setParams={setParams}
                        optionsPeriodePendaftaran={optionsPeriodePendaftaran}
                        optionsJenisSyarat={optionsJenisSyarat}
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

/** Baris dikelompokkan per periode pendaftaran; API sudah mengurutkan data per periode, jenis syarat, lalu syarat. */
const groupBy: DataTableGroupBy<SyaratSeleksiRow> = {
   getKey: (row) => row.id_periode_pendaftaran ?? "",
   renderHeader: (rows) => {
      const periode = rows[0]?.periode_pendaftaran;
      if (!periode) return <span className="text-muted-foreground">Periode tidak ditemukan</span>;

      const jumlahWajib = rows.filter((row) => row.wajib === iya_tidak.IYA).length;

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
            <div className="flex flex-wrap items-center gap-2">
               <span className="text-sm text-muted-foreground tabular-nums">
                  {formatNumber(rows.length)} syarat · {formatNumber(jumlahWajib)} wajib
               </span>
               <StatusBadge status={periode.status} />
               <Link
                  to={`${periodePendaftaranEndpoint}/detail/${periode.id}#syarat-pendaftaran`}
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
   defineColumns<SyaratSeleksiRow>()([
      {
         header: "aksi",
         accessorKey: "id",
         cell: ({ row }) => (
            <DataTableAction
               url={endpoint}
               id={row.original.id}
               onDelete={onDelete}
               useDetail={false}
               // Syarat yang sudah punya berkas pendaftar tidak bisa dihapus (API membalas 409).
               useDelete={row.original._count.berkas_pendaftar === 0}
               customEditButton={<EditDialog row={row.original} />}
            />
         ),
         meta: { className: "w-24 text-center" },
      },
      {
         id: "jenis_syarat",
         header: "jenis syarat",
         cell: ({ row }) => <KodeNama value={row.original.jenis_syarat_seleksi} />,
         meta: { className: "whitespace-normal" },
      },
      {
         id: "syarat_seleksi",
         header: "syarat seleksi",
         cell: ({ row }) => <KodeNama value={row.original.syarat_seleksi} />,
         meta: { className: "whitespace-normal" },
      },
      {
         id: "kelompok_syarat",
         header: "kelompok / tipe",
         cell: ({ row }) => {
            const syarat = row.original.syarat_seleksi;

            return (
               <div className="min-w-0">
                  <div>{syarat?.kelompok_syarat?.nama ?? "-"}</div>
                  {syarat?.tipe_syarat ? <div className="text-xs text-muted-foreground">{enumToLabel(syarat.tipe_syarat)}</div> : null}
               </div>
            );
         },
         meta: { className: "whitespace-normal" },
      },
      {
         id: "wajib",
         header: "wajib",
         cell: ({ row }) =>
            row.original.wajib === iya_tidak.IYA ? (
               <Check className="mx-auto size-4 stroke-3 text-primary" aria-label="Ya" />
            ) : (
               <Minus className="mx-auto size-4 text-muted-foreground" aria-label="Tidak" />
            ),
         meta: { className: "w-24 text-center" },
      },
      {
         id: "berkas",
         header: "berkas",
         cell: ({ row }) => (
            <span className="tabular-nums" title="Jumlah berkas pendaftar yang sudah diunggah untuk syarat ini">
               {formatNumber(row.original._count.berkas_pendaftar)}
            </span>
         ),
         meta: { className: "w-24 text-right" },
      },
   ]);
