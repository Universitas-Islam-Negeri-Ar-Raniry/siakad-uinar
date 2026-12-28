import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { Fakultas } from "@/lib/types/fakultas";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

const endpoint = "/data-pelengkap/perguruan-tinggi/fakultas";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<Fakultas>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<Fakultas, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         accessorKey: "kode",
         header: "kode",
         meta: {
            className: "text-center",
         },
      },
      {
         accessorKey: "nama",
         header: "nama fakultas",
      },
      {
         accessorKey: "nama_singkat",
         header: "singkatan",
         meta: {
            className: "text-center",
         },
      },
      {
         accessorKey: "dekan.nama_dekan",
         header: "dekan",
      },
      {
         accessorKey: "dekan.nama_wakil_dekan_1",
         header: "1",
      },
      {
         accessorKey: "dekan.nama_wakil_dekan_2",
         header: "2",
      },
      {
         accessorKey: "dekan.nama_wakil_dekan_3",
         header: "3",
      },
      {
         accessorKey: "dekan.nama_wakil_dekan_4",
         header: "4",
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Fakultas"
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
