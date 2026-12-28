import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "./utils";
import type { SyaratUnggahAktivitas } from "@/lib/types/syarat_unggah_aktivitas";

export default function Index() {
   return (
      <CardTable
         title="Syarat Unggah Aktivitas"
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
   defineColumns<SyaratUnggahAktivitas>()([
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
         header: "jenis aktivitas",
         accessorKey: "jenis_aktivitas_mahasiswa.nama",
      },
   ]);
