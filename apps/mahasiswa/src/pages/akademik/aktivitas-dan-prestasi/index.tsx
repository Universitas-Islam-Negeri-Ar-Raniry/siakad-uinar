import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { AktivitasPrestasi } from "@/lib/types/aktivitas_prestasi";
import { status_valid_aktivitas } from "@/lib/types/status_valid_aktivitas";
import { enumToLabel, formatTanggalID, joinNullable } from "@/lib/utils";
import { Award, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { StatusBadge } from "./component/status-badge";
import { endpoint } from "./utils";

export default function Index() {
   return (
      <CardTable
         title="Aktivitas & Prestasi"
         section={{
            icon: Award,
            title: "Aktivitas Diajukan",
            description:
               "Aktivitas dan prestasi yang Anda ajukan beserta status validasinya. Aktivitas yang sudah valid tidak dapat diubah.",
         }}
         endpoint={endpoint}
         columns={columns}
         cardAction={
            <Button asChild>
               <Link to={`${endpoint}/forms`}>
                  <Plus /> Tambah
               </Link>
            </Button>
         }
      />
   );
}

const formatTanggal = (value?: Date) => formatTanggalID(value, "dd MMM yyyy");

const columns = (onDelete: (id: string) => void) =>
   defineColumns<AktivitasPrestasi>()([
      {
         accessorKey: "id",
         cell: ({ row }) => {
            // Server menolak perubahan aktivitas yang sudah divalidasi, jadi hanya detail yang tersedia.
            const bisaDiubah = row.original.valid !== status_valid_aktivitas.VALID;

            return (
               <DataTableAction
                  url={endpoint}
                  id={String(row.original.id)}
                  onDelete={onDelete}
                  useEdit={bisaDiubah}
                  useDelete={bisaDiubah}
               />
            );
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         header: "nama aktivitas",
         accessorKey: "nama_aktivitas",
         cell: ({ row }) => (
            <div className="space-y-1">
               <div className="font-medium">{row.original.nama_aktivitas}</div>
               <div className="text-muted-foreground text-sm">
                  {joinNullable(row.original.kelompok_aktivitas_mahasiswa?.nama, enumToLabel(row.original.jenis_kegiatan))}
               </div>
            </div>
         ),
      },
      {
         header: "periode",
         accessorKey: "periode.nama",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "tanggal pelaksanaan",
         meta: { className: "text-center" },
         cell: ({ row }) => `${formatTanggal(row.original.tanggal_mulai)} s.d. ${formatTanggal(row.original.tanggal_selesai)}`,
      },
      {
         header: "tingkat / penyelenggara",
         cell: ({ row }) => (
            <div className="space-y-1">
               <div className="font-medium">{row.original.tingkat_prestasi?.nama}</div>
               <div className="text-muted-foreground text-sm">{row.original.penyelenggara}</div>
            </div>
         ),
      },
      {
         header: "poin",
         accessorKey: "kelompok_aktivitas_mahasiswa.poin",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "status",
         accessorKey: "valid",
         cell: ({ row }) => (
            <div className="space-y-1 text-center">
               <StatusBadge valid={row.original.valid} />
               {row.original.keterangan && <div className="text-muted-foreground text-xs">{row.original.keterangan}</div>}
            </div>
         ),
         meta: {
            className: "text-center",
         },
      },
   ]);
