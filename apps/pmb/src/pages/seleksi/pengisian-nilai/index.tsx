import CardTable from "@/components/card-table";
import type { DataTableGroupBy } from "@/components/data-table";
import { PageTransition } from "@/components/page-transition";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { formatTanggalID, joinNullable } from "@/lib/utils";
import { useFormOptions } from "@/pages/pengaturan/jadwal-seleksi/component/use-form-options";
import { formatJadwal } from "@/pages/pengaturan/seleksi-pendaftaran/component/format-jadwal";
import { BoneSuspense } from "boneyard-js/react";
import { ClipboardPen, Eye, Lock } from "lucide-react";
import { lazy, useState } from "react";
import { Link } from "react-router-dom";
import BarProgres from "./component/bar-progres";
import Ringkasan from "./component/ringkasan";
import { defaultParams, endpoint, isiNilaiPath, LABEL_STATUS_PENGISIAN, type Params, type PengisianNilaiRow, type StatusPengisian } from "./utils";

const Filter = lazy(() => import("./component/filter"));

const varianStatus: Record<StatusPengisian, "default" | "secondary" | "outline"> = {
   LENGKAP: "default",
   BELUM_LENGKAP: "secondary",
   TERKUNCI: "outline",
   TANPA_PESERTA: "outline",
};

export default function Index() {
   const [search, setSearch] = useState("");
   const [params, setParams] = useState<Params>(defaultParams);
   const { optionsPeriodePendaftaran, optionsJenisSeleksi, optionsByPeriode } = useFormOptions();

   const handleSearch = () => setParams((prev) => ({ ...prev, search: search.trim() }));

   return (
      <PageTransition>
         <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Progres pengisian nilai dan kehadiran tiap tahapan seleksi dari semua periode.</p>
            <BoneSuspense name="seleksi_pengisian_nilai_filter">
               <Filter
                  search={search}
                  setSearch={setSearch}
                  handleSearch={handleSearch}
                  params={params}
                  setParams={setParams}
                  optionsPeriode={optionsPeriodePendaftaran}
                  optionsJenisProgram={optionsByPeriode.get(params.id_periode_pendaftaran)?.jenisProgram ?? []}
                  optionsTahapan={optionsJenisSeleksi}
               />
            </BoneSuspense>
            <Ringkasan params={params} setParams={setParams} />
            <CardTable
               title="Pengisian Nilai"
               endpoint={endpoint}
               columns={columns}
               params={params}
               groupBy={groupBy}
               getRowId={(row) => row.id}
               skeletonName="seleksi_pengisian_nilai_table"
            />
         </div>
      </PageTransition>
   );
}

/** Baris dikelompokkan per periode; API sudah mengurutkan per periode lalu urutan tahapan. */
const groupBy: DataTableGroupBy<PengisianNilaiRow> = {
   getKey: (row) => row.id_periode_pendaftaran,
   renderHeader: (rows) => {
      const periode = rows[0]?.periode_pendaftaran;
      if (!periode) return <span className="text-muted-foreground">Periode tidak ditemukan</span>;
      return (
         <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
               <span className="font-medium text-foreground">{periode.periode?.nama ?? "-"}</span>
               <span className="text-sm text-muted-foreground">{joinNullable(periode.gelombang?.nama, periode.jalur_pendaftaran?.nama) || "-"}</span>
               <span className="text-sm text-muted-foreground tabular-nums">
                  {formatTanggalID(periode.tanggal_mulai, "dd MMM yyyy")} – {formatTanggalID(periode.tanggal_berakhir, "dd MMM yyyy")}
               </span>
            </div>
            <StatusBadge status={periode.status} />
         </div>
      );
   },
};

const columns = defineColumns<PengisianNilaiRow>()([
   {
      id: "tahapan",
      header: "tahapan",
      cell: ({ row }) => (
         <div className="min-w-44 space-y-1">
            <div className="font-medium">
               <span className="text-muted-foreground tabular-nums">{row.original.tahapan.urutan}.</span> {row.original.tahapan.nama}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
               <span className="font-mono text-xs text-muted-foreground">{row.original.tahapan.kode}</span>
               {row.original.kelulusan === "nilai" ? null : <Badge variant="outline">Kehadiran</Badge>}
            </div>
         </div>
      ),
      meta: { className: "whitespace-normal" },
   },
   {
      id: "jenis_program",
      header: "jenis program",
      cell: ({ row }) => row.original.jenis_program?.nama ?? "-",
   },
   {
      id: "jadwal",
      header: "jadwal",
      cell: ({ row }) => formatJadwal(row.original),
   },
   {
      id: "progres",
      header: "progres",
      cell: ({ row }) => <BarProgres progres={row.original.progres} />,
      meta: { className: "whitespace-normal" },
   },
   {
      id: "status",
      header: "status",
      cell: ({ row }) => {
         const status = row.original.progres.status;
         return (
            <Badge variant={varianStatus[status]}>
               {status === "TERKUNCI" ? <Lock aria-hidden="true" /> : null}
               {LABEL_STATUS_PENGISIAN[status]}
            </Badge>
         );
      },
   },
   {
      id: "aksi",
      header: "",
      cell: ({ row }) => {
         const terkunci = row.original.progres.status === "TERKUNCI";
         return (
            <Button size="sm" variant={terkunci ? "outline" : "default"} asChild>
               <Link to={isiNilaiPath(row.original.id)}>
                  {terkunci ? <Eye aria-hidden="true" /> : <ClipboardPen aria-hidden="true" />}
                  {terkunci ? "Lihat nilai" : "Isi nilai"}
               </Link>
            </Button>
         );
      },
   },
]);
