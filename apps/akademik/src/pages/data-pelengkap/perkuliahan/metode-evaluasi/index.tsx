import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { MetodeEvaluasi } from "@/lib/types/metode_evaluasi";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

const endpoint = "/data-pelengkap/perkuliahan/metode-evaluasi";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<MetodeEvaluasi>()<unknown>([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<MetodeEvaluasi, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-25",
         },
      },
      {
         accessorKey: "nama",
         header: "nama",
      },
      {
         accessorKey: "jenis_evaluasi.nama",
         header: "jenis evaluasi",
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Metode Evaluasi"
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
