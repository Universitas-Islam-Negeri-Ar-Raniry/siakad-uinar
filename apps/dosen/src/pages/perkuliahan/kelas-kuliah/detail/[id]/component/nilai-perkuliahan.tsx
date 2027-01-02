import type { ColumnDef } from "@tanstack/react-table";
import { BookOpen, Check, Lightbulb, List, LockOpen } from "lucide-react";
import { DataTable } from "@/components/data-table";
import { Alert, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { Kelas, KomposisiNilai, Peserta } from "../types";
import { Ringkasan } from "./ringkasan";

const formatNilai = (nilai?: number | null) => nilai?.toFixed(2) ?? "-";

const formatBobot = (bobot: number) => `${bobot.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;

const kolomKomposisi: ColumnDef<KomposisiNilai>[] = [
   { id: "no", header: "no", cell: ({ row }) => row.index + 1, meta: { className: "w-12 text-center" } },
   { accessorKey: "nama", header: "komponen nilai" },
   { id: "bobot", header: "bobot", cell: ({ row }) => formatBobot(row.original.bobot), meta: { className: "text-right" } },
];

function Komposisi({ komposisi }: { komposisi: KomposisiNilai[] }) {
   return (
      <Dialog>
         <DialogTrigger asChild>
            <Button variant="outline" size="sm">
               <BookOpen /> Komposisi Nilai
            </Button>
         </DialogTrigger>
         <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
            <DialogHeader>
               <DialogTitle>Komposisi Nilai</DialogTitle>
               <DialogDescription>
                  Komponen nilai akhir dengan total bobot {formatBobot(komposisi.reduce((total, item) => total + item.bobot, 0))}.
               </DialogDescription>
            </DialogHeader>
            <DataTable columns={kolomKomposisi} data={komposisi} usePagination={false} showTotal={false} emptyText="Data kosong" />
         </DialogContent>
      </Dialog>
   );
}

const kolom = ({ komposisi_nilai, nilai_dikunci }: Kelas): ColumnDef<Peserta>[] => [
   { id: "no", header: "no", cell: ({ row }) => row.index + 1, meta: { className: "w-12 text-center" } },
   { accessorKey: "nim", header: "nim" },
   { id: "nama", header: "nama", cell: ({ row }) => row.original.nama ?? "-", meta: { className: "min-w-40" } },
   {
      id: "hadir",
      header: "hadir (%)",
      cell: ({ row }) => {
         const { hadir, total } = row.original.presensi;

         return total > 0 ? formatNilai((hadir / total) * 100) : "-";
      },
      meta: { bodyRowClassName: "text-center" },
   },
   ...komposisi_nilai.map(
      ({ id, nama, bobot }): ColumnDef<Peserta> => ({
         id,
         header: `${nama} (${formatBobot(bobot)})`,
         cell: ({ row }) => formatNilai(row.original.nilai.rincian[id]),
         meta: { className: "min-w-24", bodyRowClassName: "text-center" },
      }),
   ),
   { id: "nilai", header: "nilai", cell: ({ row }) => formatNilai(row.original.nilai.angka), meta: { bodyRowClassName: "text-center" } },
   { id: "grade", header: "grade", cell: ({ row }) => row.original.nilai.huruf ?? "-", meta: { bodyRowClassName: "text-center" } },
   {
      id: "lulus",
      header: "lulus",
      cell: ({ row }) => row.original.nilai.lulus && <Check className="mx-auto size-4" role="img" aria-label="Lulus" />,
      meta: { bodyRowClassName: "text-center" },
   },
   {
      id: "keterangan",
      header: "keterangan",
      cell: () =>
         nilai_dikunci && (
            <ul className="list-disc pl-4">
               <li>Nilai KRS sudah dikunci</li>
            </ul>
         ),
      meta: { className: "min-w-36" },
   },
];

export function NilaiPerkuliahan({ kelas }: { kelas: Kelas }) {
   return (
      <div className="space-y-4">
         <Ringkasan kelas={kelas} />
         {/* Waktu dan nama penutup nilai belum disimpan di SIAKAD. */}
         {kelas.nilai_dikunci && (
            <Alert role="note">
               <Lightbulb aria-hidden="true" />
               <AlertTitle>Pengisian nilai untuk kelas ini ditutup</AlertTitle>
            </Alert>
         )}
         <div className="flex flex-wrap justify-end gap-2">
            {kelas.nilai_dikunci && (
               <Button variant="outline" size="sm" disabled title="Belum tersedia di portal dosen">
                  <LockOpen /> Buka Kunci Nilai
               </Button>
            )}
            <Button variant="outline" size="sm" disabled title="Riwayat nilai belum disimpan di SIAKAD">
               <List /> Riwayat Nilai
            </Button>
            <Komposisi komposisi={kelas.komposisi_nilai} />
         </div>
         <DataTable
            columns={kolom(kelas)}
            data={kelas.peserta}
            usePagination={false}
            showTotal={false}
            emptyText="Data kosong"
            className="[&_tbody_tr:nth-child(even)]:bg-muted/60 [&_th]:border-b-2 [&_th]:bg-muted [&_th]:px-2 [&_th]:text-center [&_th]:text-foreground"
         />
      </div>
   );
}
