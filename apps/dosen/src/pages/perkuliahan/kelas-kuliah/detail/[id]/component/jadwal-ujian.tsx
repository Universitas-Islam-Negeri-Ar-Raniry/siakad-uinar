import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table";
import { formatJam, formatRuang, type Pertemuan } from "@/lib/jadwal";
import { formatHariTanggal } from "@/lib/tanggal";
import type { Kelas } from "../types";
import { Ringkasan } from "./ringkasan";

const kolom = (peserta: number): ColumnDef<Pertemuan>[] => [
   { id: "no", header: "no", cell: ({ row }) => row.index + 1, meta: { className: "w-12 text-center" } },
   { accessorKey: "jenis_pertemuan", header: "jenis ujian" },
   // Pembagian kelompok belum disimpan di SIAKAD, jadi selalu kosong.
   { id: "kelompok", header: "kelompok", cell: () => null },
   { id: "tanggal", header: "tanggal", cell: ({ row }) => formatHariTanggal(row.original.tanggal), meta: { className: "min-w-32" } },
   {
      id: "waktu",
      header: "waktu",
      cell: ({ row }) => formatJam(row.original.jam_mulai, row.original.jam_selesai),
      meta: { bodyRowClassName: "text-center whitespace-nowrap" },
   },
   { id: "ruang", header: "ruang", cell: ({ row }) => formatRuang(row.original.ruang), meta: { className: "min-w-28" } },
   // Ujian diikuti seluruh peserta kelas.
   { id: "peserta", header: "peserta", cell: () => peserta, meta: { bodyRowClassName: "text-right" } },
];

export function JadwalUjian({ kelas }: { kelas: Kelas }) {
   return (
      <div className="space-y-4">
         <Ringkasan kelas={kelas} />
         <DataTable
            columns={kolom(kelas.peserta.length)}
            data={kelas.pertemuan.filter((item) => item.termasuk_ujian)}
            usePagination={false}
            showTotal={false}
            emptyText="Data kosong"
            className="[&_tbody_tr:nth-child(even)]:bg-muted/60 [&_th]:border-b-2 [&_th]:bg-muted [&_th]:px-2 [&_th]:text-center [&_th]:text-foreground"
         />
      </div>
   );
}
