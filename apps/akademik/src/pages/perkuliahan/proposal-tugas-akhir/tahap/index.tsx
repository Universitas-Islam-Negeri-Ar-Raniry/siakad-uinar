import CardTable from "@/components/card-table";
import { endpoint } from "./utils";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { defineColumns } from "@/lib/define-columns";
import type { TahapProposal } from "@/lib/types/tahap_proposal";
import DataTableAction from "@/components/data-table-action";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<TahapProposal>()([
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
         title="Tahap Proposal"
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
