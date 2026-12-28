import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { AktivitasMbkm } from "@/lib/types/aktivitas_mbkm";
import { enumToLabel, formatTanggalID, joinNullable } from "@/lib/utils";
import { ListChecks, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "./utils";

export default function Index() {
   return (
      <CardTable
         title="Aktivitas MBKM"
         section={{
            icon: ListChecks,
            title: "Aktivitas Terdaftar",
            description: "Aktivitas MBKM yang sudah Anda daftarkan beserta status pemrosesannya.",
         }}
         endpoint={endpoint}
         columns={columns}
         cardAction={
            <Button asChild>
               <Link to={`${endpoint}/forms`}>
                  <Plus /> Daftar Aktivitas
               </Link>
            </Button>
         }
      />
   );
}

const formatTanggal = (value?: Date) => formatTanggalID(value, "dd MMM yyyy");

// Mahasiswa hanya dapat mendaftar dan melihat detail; perubahan data dilakukan oleh admin MBKM.
const columns = () =>
   defineColumns<AktivitasMbkm>()([
      {
         accessorKey: "id",
         cell: ({ getValue }) => <DataTableAction url={endpoint} id={String(getValue())} useEdit={false} useDelete={false} />,
         meta: {
            className: "text-center w-16",
         },
      },
      {
         header: "judul aktivitas",
         accessorKey: "judul",
         cell: ({ row }) => (
            <div className="space-y-1">
               <div className="font-medium">{row.original.judul}</div>
               <div className="text-muted-foreground text-sm">
                  {joinNullable(row.original.jenis_aktivitas_mahasiswa?.nama, enumToLabel(row.original.program_mbkm))}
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
         header: "instansi",
         cell: ({ row }) => (
            <div className="space-y-1">
               <div className="font-medium">{row.original.instansi?.nama}</div>
               <div className="text-muted-foreground text-sm">{row.original.posisi_pekerjaan_mitra?.posisi_pekerjaan?.nama}</div>
            </div>
         ),
      },
      {
         header: "status",
         accessorKey: "status_aktivitas_mbkm.nama",
         meta: {
            className: "text-center",
         },
      },
   ]);
