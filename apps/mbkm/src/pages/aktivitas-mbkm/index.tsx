import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { AktivitasMbkm } from "@/lib/types/aktivitas_mbkm";
import { enumToLabel, formatTanggalID, joinNullable } from "@/lib/utils";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "./utils";

export default function Index() {
   return (
      <CardTable
         title="Aktivitas MBKM"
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
   defineColumns<AktivitasMbkm>()([
      {
         accessorKey: "id",
         cell: ({ getValue }) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         header: "mahasiswa",
         accessorKey: "riwayat_pendidikan.nim",
         cell: ({ row }) => (
            <div className="whitespace-normal">
               <p className="font-semibold">{row.original.riwayat_pendidikan?.nim}</p>
               <p>{row.original.riwayat_pendidikan?.mahasiswa?.nama_mahasiswa}</p>
            </div>
         ),
      },
      {
         header: "judul aktivitas",
         accessorKey: "judul",
         cell: ({ row }) => (
            <div className="whitespace-normal">
               <p className="font-semibold">
                  {joinNullable(row.original.jenis_aktivitas_mahasiswa?.nama, enumToLabel(row.original.program_mbkm))}
               </p>
               <p>{row.original.judul}</p>
            </div>
         ),
      },
      {
         header: "periode",
         accessorKey: "periode.nama",
         meta: {
            className: "whitespace-nowrap",
         },
      },
      {
         header: "tanggal pelaksanaan",
         meta: { className: "text-center" },
         cell: ({ row }) => (
            <div className="whitespace-normal text-center">
               {formatTanggal(row.original.tanggal_mulai)} s.d. {formatTanggal(row.original.tanggal_selesai)}
            </div>
         ),
      },
      {
         header: "instansi",
         cell: ({ row }) => (
            <div className="whitespace-normal">
               <p className="font-semibold">{row.original.instansi?.nama}</p>
               <p>{row.original.posisi_pekerjaan_mitra?.posisi_pekerjaan?.nama}</p>
            </div>
         ),
      },
      {
         header: "status",
         accessorKey: "status_aktivitas_mbkm.nama",
      },
   ]);
