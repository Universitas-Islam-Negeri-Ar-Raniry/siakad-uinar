import CardTable from "@/components/card-table";
import { endpoint } from "./utils";
import type { KategoriEdom } from "@/lib/types/kategori_edom";
import { defineColumns } from "@/lib/define-columns";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<KategoriEdom>()([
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
         header: "nama",
         accessorKey: "nama",
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Kategori EDOM"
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
