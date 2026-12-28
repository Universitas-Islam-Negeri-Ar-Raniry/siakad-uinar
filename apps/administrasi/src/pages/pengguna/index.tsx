import CardTable from "@/components/card-table";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "./utils";
import { defineColumns } from "@/lib/define-columns";
import type { Pengguna } from "@/lib/types/pengguna";
import DataTableAction from "@/components/data-table-action";
import { RoleAksesBadge } from "@/components/role-akses-badge";

export default function Index() {
   return (
      <CardTable
         title="Pengguna"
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
   defineColumns<Pengguna>()([
      {
         header: "aksi",
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.username);

            return <DataTableAction url={endpoint} id={id} onDelete={onDelete} />;
         },
         meta: {
            className: "text-center w-20",
         },
      },
      {
         header: "username",
         accessorKey: "username",
      },
      {
         header: "role akses",
         cell: ({ row }) => {
            const { original } = row;
            return <RoleAksesBadge role={original?.role_akses} />;
         },
      },
   ]);
