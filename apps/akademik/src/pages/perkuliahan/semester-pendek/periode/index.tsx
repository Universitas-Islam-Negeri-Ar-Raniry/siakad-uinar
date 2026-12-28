import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "./utils";
import type { AturanSemesterPendek } from "@/lib/types/aturan_semester_pendek";
import { formatTanggalID } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";

export default function Index() {
   return (
      <CardTable
         title="Periode Semester Pendek"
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

const columns = (onDelete: (id: string) => void) =>
   defineColumns<AturanSemesterPendek>()([
      {
         cell: ({ row }) => {
            const { original } = row;
            return <DataTableAction url={endpoint} id={String(original?.id_periode)} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         accessorKey: "id_periode",
         header: "kode",
         meta: {
            className: "text-center",
         },
      },
      {
         accessorKey: "periode.nama",
         header: "nama",
      },
      {
         header: "tanggal penawaran",
         meta: { className: "text-center" },
         columns: [
            {
               header: "mulai",
               meta: { className: "text-center" },
               cell: ({ row }) => {
                  const { original } = row;
                  return formatTanggalID(original?.tanggal_awal_penawaran);
               },
            },
            {
               header: "selesai",
               meta: { className: "text-center" },
               cell: ({ row }) => {
                  const { original } = row;
                  return formatTanggalID(original?.tanggal_akhir_penawaran);
               },
            },
         ],
      },
      {
         header: "tanggal perkuliahan",
         meta: { className: "text-center" },
         columns: [
            {
               header: "mulai",
               meta: { className: "text-center" },
               cell: ({ row }) => {
                  const { original } = row;
                  return formatTanggalID(original?.periode?.tanggal_awal_kuliah);
               },
            },
            {
               header: "selesai",
               meta: { className: "text-center" },
               cell: ({ row }) => {
                  const { original } = row;
                  return formatTanggalID(original?.periode?.tanggal_akhir_kuliah);
               },
            },
         ],
      },
      {
         header: "minimal",
         meta: { className: "text-center" },
         accessorKey: "minimal_jumlah_pendaftar",
      },
      {
         header: "aktif",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return <StatusBadge status={original?.status} />;
         },
      },
   ]);
