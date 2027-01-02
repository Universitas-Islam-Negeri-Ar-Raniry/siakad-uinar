import type { ColumnDef } from "@tanstack/react-table";
import { Users } from "lucide-react";
import { DataTable } from "@/components/data-table";
import { Kosong } from "@/components/kosong";
import { RichText } from "@/components/rich-text";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { formatJam } from "@/lib/jadwal";
import { formatHariTanggal } from "@/lib/tanggal";
import type { Kelas, Peserta, PertemuanKelas } from "../types";
import { Ringkasan } from "./ringkasan";

const kolomPeserta = ({ presensi }: PertemuanKelas): ColumnDef<Peserta>[] => [
   { id: "no", header: "no", cell: ({ row }) => row.index + 1, meta: { className: "w-12 text-center" } },
   { accessorKey: "nim", header: "nim", meta: { className: "text-center" } },
   { id: "nama", header: "nama mahasiswa", cell: ({ row }) => row.original.nama ?? "-" },
   { id: "status", header: "status", cell: ({ row }) => presensi[row.original.nim] ?? "Belum diisi", meta: { className: "text-center" } },
];

function DaftarPresensi({ pertemuan, peserta }: { pertemuan: PertemuanKelas; peserta: Peserta[] }) {
   return (
      <Dialog>
         <DialogTrigger asChild>
            <Button variant="outline" size="icon-sm" title="Lihat presensi" aria-label={`Lihat presensi sesi ${pertemuan.sesi}`}>
               <Users />
            </Button>
         </DialogTrigger>
         <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-3xl">
            <DialogHeader>
               <DialogTitle>Presensi Sesi {pertemuan.sesi}</DialogTitle>
               <DialogDescription>
                  {formatHariTanggal(pertemuan.tanggal)}. Hadir {pertemuan.hadir} dari {peserta.length} peserta.
               </DialogDescription>
            </DialogHeader>
            <DataTable columns={kolomPeserta(pertemuan)} data={peserta} usePagination={false} showTotal={false} />
         </DialogContent>
      </Dialog>
   );
}

const kolom = (peserta: Peserta[]): ColumnDef<PertemuanKelas>[] => [
   { accessorKey: "sesi", header: "sesi", meta: { bodyRowClassName: "text-right" } },
   {
      id: "waktu",
      header: "waktu",
      cell: ({ row: { original } }) => (
         <>
            <div>{formatHariTanggal(original.tanggal, "short")}</div>
            <div className="text-muted-foreground">{formatJam(original.jam_mulai, original.jam_selesai)}</div>
         </>
      ),
      meta: { bodyRowClassName: "text-center whitespace-nowrap" },
   },
   {
      id: "materi",
      header: "rencana & realisasi materi",
      cell: ({ row: { original } }) => (
         <div className="divide-y [&>*]:py-1.5">
            <div>
               <span className="sr-only">Rencana: </span>
               <RichText html={original.rencana_materi} />
            </div>
            <div>
               <span className="sr-only">Realisasi: </span>
               <RichText html={original.realisasi_materi} />
            </div>
         </div>
      ),
      meta: { className: "min-w-32" },
   },
   { id: "dosen", header: "pengajar", cell: ({ row }) => row.original.dosen ?? "-", meta: { className: "min-w-24" } },
   { id: "ruang", header: "ruang", cell: ({ row }) => row.original.ruang?.kode ?? "-", meta: { bodyRowClassName: "text-center" } },
   { accessorKey: "hadir", header: "hadir", meta: { bodyRowClassName: "text-right" } },
   {
      id: "persen",
      header: "kehadiran (%)",
      cell: ({ row }) => (peserta.length > 0 ? ((row.original.hadir / peserta.length) * 100).toFixed(2) : "-"),
      meta: { bodyRowClassName: "text-right" },
   },
   {
      id: "absen",
      header: "absen",
      cell: ({ row }) => <DaftarPresensi pertemuan={row.original} peserta={peserta} />,
      meta: { bodyRowClassName: "text-center" },
   },
];

export function PresensiKelas({ kelas }: { kelas: Kelas }) {
   return (
      <div className="space-y-4">
         <Ringkasan kelas={kelas} />
         {kelas.pertemuan.length > 0 ? (
            <DataTable
               columns={kolom(kelas.peserta)}
               data={kelas.pertemuan}
               usePagination={false}
               showTotal={false}
               className="[&_tbody_tr:nth-child(even)]:bg-muted/60 [&_th]:border-b-2 [&_th]:bg-muted [&_th]:px-2 [&_th]:text-center [&_th]:tracking-normal [&_th]:text-foreground"
            />
         ) : (
            <Kosong title="Belum ada presensi" description="Pertemuan kelas ini belum dijadwalkan." />
         )}
      </div>
   );
}
