import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { Periode } from "@/lib/types/periode";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "./utils";
import { formatTanggalID } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<Periode>()([
      {
         accessorKey: "id_periode",
         cell: ({ getValue }: CellContext<Periode, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         header: "id periode",
         cell: ({ row }) => {
            const { original } = row;
            return original.id_periode;
         },
      },
      {
         accessorKey: "nama",
         header: "nama",
      },
      {
         header: "tanggal awal kuliah",
         cell: ({ row }) => {
            const { original } = row;
            return formatTanggalID(original.tanggal_awal_kuliah);
         },
      },
      {
         header: "tanggal akhir kuliah",
         cell: ({ row }) => {
            const { original } = row;
            return formatTanggalID(original.tanggal_akhir_kuliah);
         },
      },
      {
         header: "tanggal awal uts",
         cell: ({ row }) => {
            const { original } = row;
            return formatTanggalID(original.tanggal_awal_uts);
         },
      },
      {
         header: "tanggal akhir uts",
         cell: ({ row }) => {
            const { original } = row;
            return formatTanggalID(original.tanggal_akhir_uts);
         },
      },
      {
         header: "status",
         cell: ({ row }) => {
            const { original } = row;
            return <StatusBadge status={original.status} />;
         },
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Periode Akademik"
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
