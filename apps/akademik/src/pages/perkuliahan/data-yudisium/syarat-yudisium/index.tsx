import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "./utils";
import type { SyaratYudisium } from "@/lib/types/syarat_yudisium";
import { StatusAktifBadge } from "@/components/status-aktif-badge";

export default function Index() {
   return (
      <CardTable
         title="Syarat Yudisium"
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
   defineColumns<SyaratYudisium>()([
      {
         accessorKey: "id",
         cell: ({ getValue }) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         header: "nama",
         accessorKey: "nama",
      },
      {
         header: "keterangan",
         accessorKey: "keterangan",
      },
      {
         header: "aktif",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return <StatusAktifBadge aktif={original.aktif} />;
         },
      },
   ]);
