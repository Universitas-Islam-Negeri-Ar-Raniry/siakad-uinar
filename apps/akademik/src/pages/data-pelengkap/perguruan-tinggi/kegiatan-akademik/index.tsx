import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { Fakultas } from "@/lib/types/fakultas";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

const endpoint = "/data-pelengkap/perguruan-tinggi/kegiatan-akademik";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<Fakultas>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<Fakultas, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         accessorKey: "kode",
         header: "kode",
      },
      {
         accessorKey: "nama",
         header: "nama",
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Kegiatan Akademik"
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
