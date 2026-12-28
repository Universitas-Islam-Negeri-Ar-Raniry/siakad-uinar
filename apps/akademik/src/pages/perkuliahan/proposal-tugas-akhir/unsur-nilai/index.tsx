import CardTable from "@/components/card-table";
import { endpoint } from "./utils";
import { defineColumns } from "@/lib/define-columns";
import type { UnsurNilaiProposal } from "@/lib/types/unsur_nilai_proposal";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<UnsurNilaiProposal>()([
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
         header: "kode",
         accessorKey: "kode",
         meta: {
            className: "text-center w-30",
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
         title="Unsur Nilai Proposal"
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
