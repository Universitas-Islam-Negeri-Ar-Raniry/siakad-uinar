import CardTable from "@/components/card-table";
import { endpoint } from "./utils";
import type { KategoriKuesioner } from "@/lib/types/kategori_kuesioner";
import { defineColumns } from "@/lib/define-columns";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<KategoriKuesioner>()([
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
         title="Kategori Kuesioner Layanan"
         endpoint={endpoint}
         columns={columns}
         cardAction={
            <Button asChild>
               <Link to={`${endpoint}/forms`}>
                  <Plus /> Tamah
               </Link>
            </Button>
         }
      />
   );
}
