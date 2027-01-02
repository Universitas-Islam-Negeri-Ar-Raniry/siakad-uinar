import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table";
import { Kosong } from "@/components/kosong";
import { StatusJadwalBadge } from "@/components/status-jadwal-badge";
import { formatJam, formatRuang, type Pertemuan } from "@/lib/jadwal";
import { formatHariTanggal } from "@/lib/tanggal";
import type { Kelas } from "../types";
import { Ringkasan } from "./ringkasan";

const columns: ColumnDef<Pertemuan>[] = [
   { accessorKey: "sesi", header: "sesi", meta: { className: "w-14", bodyRowClassName: "text-right" } },
   {
      id: "waktu",
      header: "hari & waktu",
      cell: ({ row: { original } }) => (
         <>
            <div>{formatHariTanggal(original.tanggal)}</div>
            <div className="text-muted-foreground">{formatJam(original.jam_mulai, original.jam_selesai)}</div>
         </>
      ),
      meta: { bodyRowClassName: "whitespace-nowrap" },
   },
   { id: "ruang", header: "ruang kuliah", cell: ({ row }) => formatRuang(row.original.ruang), meta: { className: "min-w-28" } },
   { accessorKey: "jenis_pertemuan", header: "jenis jadwal" },
   { id: "dosen", header: "nama pengajar", cell: ({ row }) => row.original.dosen ?? "-", meta: { className: "min-w-28" } },
   // Pembagian kelompok belum disimpan di SIAKAD, jadi selalu kosong.
   { id: "kelompok", header: "kelompok", cell: () => null },
   {
      id: "status",
      header: "status",
      cell: ({ row }) => <StatusJadwalBadge status={row.original.status_jadwal} />,
      meta: { bodyRowClassName: "text-center" },
   },
];

export function JadwalPerkuliahan({ kelas }: { kelas: Kelas }) {
   const pertemuan = kelas.pertemuan.filter((item) => !item.termasuk_ujian);

   return (
      <div className="space-y-4">
         <Ringkasan kelas={kelas} />
         {pertemuan.length > 0 ? (
            <DataTable
               columns={columns}
               data={pertemuan}
               usePagination={false}
               showTotal={false}
               className="[&_tbody_tr:nth-child(even)]:bg-muted/60 [&_th]:border-b-2 [&_th]:bg-muted [&_th]:px-2 [&_th]:text-center [&_th]:text-foreground"
            />
         ) : (
            <Kosong title="Belum ada jadwal perkuliahan" description="Pertemuan kelas ini belum dijadwalkan." />
         )}
      </div>
   );
}
