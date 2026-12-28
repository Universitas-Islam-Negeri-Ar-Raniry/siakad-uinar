import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { TingkatPend } from "@/lib/types/tingkat_pend";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

const endpoint = "/data-pelengkap/perguruan-tinggi/sistem-kuliah";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<TingkatPend>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<TingkatPend, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         accessorKey: "nama",
         header: "nama sistem kuliah",
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Sistem Kuliah"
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
