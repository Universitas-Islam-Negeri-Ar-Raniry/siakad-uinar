import CardTable from "@/components/card-table";
import { endpoint } from "./utils";
import type { KegiatanAkademik } from "@/lib/types/kegiatan_akademik";
import { defineColumns } from "@/lib/define-columns";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<KegiatanAkademik>()([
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
            className: "text-center w-50",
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
