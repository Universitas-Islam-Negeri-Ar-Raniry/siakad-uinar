import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "./utils";
import type { PesertaWisuda } from "@/lib/types/peserta_wisuda";
import { joinNullable } from "@/lib/utils";
import { StatusIyaTidakBadge } from "@/components/status-iya-tidak-badge";

export default function Index() {
   return (
      <CardTable
         title="Peserta Wisuda"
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
   defineColumns<PesertaWisuda>()([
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
         header: "nim",
         accessorKey: "riwayat_pendidikan.nim",
      },
      {
         header: "nama",
         accessorKey: "riwayat_pendidikan.mahasiswa.nama_mahasiswa",
      },
      {
         header: "angkatan",
         meta: { className: "text-center" },
         accessorKey: "riwayat_pendidikan.angkatan",
      },
      {
         header: "program studi",
         cell: ({ row }) => {
            const { original } = row;
            return joinNullable(
               original?.riwayat_pendidikan?.program_studi?.tingkat_pend?.jenjang,
               original?.riwayat_pendidikan?.program_studi?.nama,
            );
         },
      },
      {
         header: "periode yudisium",
         cell: ({ row }) => {
            const { original } = row;
            return joinNullable(
               original?.peserta_yudisium?.periode_yudisium?.nama,
               original?.peserta_yudisium?.periode_yudisium?.periode?.nama,
            );
         },
      },
      {
         header: "ipk",
         meta: { className: "text-center" },
         accessorKey: "ipk",
      },
      {
         header: "komitmen wisuda",
         meta: { className: "text-center" },
         columns: [
            {
               header: "setuju",
               meta: { className: "text-center" },
               cell: ({ row }) => {
                  const { original } = row;
                  return <StatusIyaTidakBadge status={original?.setuju_ikut_wisuda} />;
               },
            },
            {
               header: "validasi",
               meta: { className: "text-center" },
               cell: ({ row }) => {
                  const { original } = row;
                  return <StatusIyaTidakBadge status={original?.setuju_ikut_wisuda} />;
               },
            },
            {
               header: "hadir",
               meta: { className: "text-center" },
               cell: ({ row }) => {
                  const { original } = row;
                  return <StatusIyaTidakBadge status={original?.setuju_ikut_wisuda} />;
               },
            },
         ],
      },
   ]);
