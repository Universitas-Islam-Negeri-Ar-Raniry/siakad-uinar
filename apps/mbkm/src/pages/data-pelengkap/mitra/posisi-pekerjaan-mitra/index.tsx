import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "./utils";
import type { PosisiPekerjaanMitra } from "@/lib/types/posisi_pekerjaan_mitra";
import { StatusBadge } from "@/components/status-badge";

export default function Index() {
   return (
      <CardTable
         title="Posisi Pekerjaan Mitra"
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
   defineColumns<PosisiPekerjaanMitra>()([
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
         header: "posisi pekerjaan",
         accessorKey: "posisi_pekerjaan.nama",
      },
      {
         header: "instansi",
         accessorKey: "instansi.nama",
      },
      {
         header: "aktif",
         accessorKey: "aktif",
         cell: ({ getValue }) => <StatusBadge status={String(getValue())} />,
         meta: {
            className: "text-center w-30",
         },
      },
   ]);
