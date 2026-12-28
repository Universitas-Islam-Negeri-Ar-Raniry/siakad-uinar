import CardTable from "@/components/card-table";
import { endpoint } from "./utils";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import type { Pengumuman } from "@/lib/types/pengumuman";
import { defineColumns } from "@/lib/define-columns";
import DataTableAction from "@/components/data-table-action";
import { StatusIyaTidakBadge } from "@/components/status-iya-tidak-badge";
import { timeAgo } from "@/lib/utils";

const getUnitName = (fakultas?: Pengumuman["fakultas"] | null, program_studi?: Pengumuman["program_studi"] | null): string => {
   const namaFakultas = fakultas?.nama?.trim();
   const namaProgramStudi = program_studi?.nama?.trim();

   if (namaFakultas && namaProgramStudi) {
      return `${namaFakultas} - ${namaProgramStudi}`;
   }

   if (namaFakultas) {
      return namaFakultas;
   }

   if (namaProgramStudi) {
      return namaProgramStudi;
   }

   return "-";
};

const columns = (onDelete: (id: string) => void) =>
   defineColumns<Pengumuman>()([
      {
         header: "aksi",
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.id);

            return <DataTableAction url={endpoint} id={id} useDetail={false} onDelete={onDelete} />;
         },
         meta: {
            className: "text-center w-20",
         },
      },
      {
         header: "waktu",
         cell: ({ row }) => {
            const { original } = row;
            return timeAgo(original.create_at);
         },
         meta: {
            className: "text-center w-50",
         },
      },
      {
         header: "judul",
         accessorKey: "judul",
      },
      {
         header: "Unit",
         cell: ({ row }) => {
            const { original } = row;
            const { fakultas, program_studi } = original;

            return getUnitName(fakultas, program_studi);
         },
      },
      {
         header: "aktif",
         cell: ({ row }) => {
            const { original } = row;
            return <StatusIyaTidakBadge status={original.aktif} />;
         },
         meta: {
            className: "text-center w-30",
         },
      },
      {
         header: "prioritas",
         cell: ({ row }) => {
            const { original } = row;
            return <StatusIyaTidakBadge status={original.prioritas} />;
         },
         meta: {
            className: "text-center w-30",
         },
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Pengumuman"
         endpoint={endpoint}
         columns={columns}
         cardAction={
            <Button asChild>
               <Link to={`${endpoint}/forms`}>
                  <Plus /> tambah
               </Link>
            </Button>
         }
      />
   );
}
