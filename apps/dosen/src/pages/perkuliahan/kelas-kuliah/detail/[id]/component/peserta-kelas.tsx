import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table";
import { Kosong } from "@/components/kosong";
import { Badge } from "@/components/ui/badge";
import type { Kelas, Peserta } from "../types";
import { Ringkasan } from "./ringkasan";

const STATUS_KRS = {
   DRAFT: { label: "Draf", variant: "secondary" },
   PENGAJUAN: { label: "Pengajuan", variant: "outline" },
   DISETUJUI: { label: "Disetujui", variant: "default" },
} as const;

const columns: ColumnDef<Peserta>[] = [
   { id: "no", header: "no", cell: ({ row }) => row.index + 1, meta: { className: "w-12 text-center" } },
   { accessorKey: "nim", header: "nim", meta: { className: "text-center" } },
   { id: "nama", header: "nama mahasiswa", cell: ({ row }) => row.original.nama ?? "-", meta: { className: "min-w-48" } },
   { accessorKey: "program_studi", header: "program studi", meta: { className: "min-w-40" } },
   { accessorKey: "angkatan", header: "angkatan", meta: { className: "text-center" } },
   {
      id: "status_krs",
      header: "status krs",
      cell: ({ row: { original } }) => {
         const status = original.status_krs && STATUS_KRS[original.status_krs];

         return status ? <Badge variant={status.variant}>{status.label}</Badge> : "-";
      },
      meta: { className: "text-center" },
   },
   {
      id: "presensi",
      header: "presensi",
      cell: ({ row }) => `${row.original.presensi.hadir}/${row.original.presensi.total}`,
      meta: { className: "text-right" },
   },
   {
      id: "hadir",
      header: "hadir (%)",
      cell: ({ row }) => {
         const { hadir, total } = row.original.presensi;

         return total > 0 ? Math.round((hadir / total) * 100) : "-";
      },
      meta: { className: "text-right" },
   },
];

export function PesertaKelas({ kelas }: { kelas: Kelas }) {
   return (
      <div className="space-y-4">
         <Ringkasan kelas={kelas} />
         {kelas.peserta.length > 0 ? (
            <DataTable
               columns={columns}
               data={kelas.peserta}
               total={kelas.peserta.length}
               usePagination={false}
               className="[&_tbody_tr:nth-child(even)]:bg-muted/60 [&_th]:border-b-2 [&_th]:bg-muted [&_th]:text-foreground"
            />
         ) : (
            <Kosong title="Belum ada peserta" description="Belum ada mahasiswa yang mengambil kelas ini." />
         )}
      </div>
   );
}
