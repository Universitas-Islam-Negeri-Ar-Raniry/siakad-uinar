import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { JasAlmamater } from "@/lib/types/jas_almamater";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

const endpoint = "/data-pelengkap/biodata/jas-almamater";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<JasAlmamater>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<JasAlmamater, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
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
         header: "jas almamater",
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Jas Almamater"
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
