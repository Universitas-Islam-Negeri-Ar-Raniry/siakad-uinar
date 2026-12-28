import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "./utils";
import type { KelompokAktivitasMahasiswa } from "@/lib/types/kelompok_aktivitas_mahasiswa";
import { StatusBadge } from "@/components/status-badge";

export default function Index() {
   return (
      <CardTable
         title="Kelompok Aktivitas"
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
   defineColumns<KelompokAktivitasMahasiswa>()([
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
         header: "nama",
         accessorKey: "nama",
      },
      {
         header: "nama (en)",
         accessorKey: "nama_en",
      },
      {
         header: "jenis",
         accessorKey: "jenis_aktivitas_mahasiswa.nama",
      },
      {
         header: "poin",
         meta: { className: "text-center" },
         accessorKey: "poin",
      },
      {
         header: "aktif",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return <StatusBadge status={original?.aktif} />;
         },
      },
   ]);
