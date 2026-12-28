import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { JenisKegiatanPendukung } from "@/lib/types/jenis_kegiatan_pendukung";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

const endpoint = "/data-pelengkap/perkuliahan/jenis-kegiatan-pendukung";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<JenisKegiatanPendukung>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<JenisKegiatanPendukung, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         accessorKey: "kode",
         header: "kode",
         meta: {
            className: "text-center",
         },
      },
      {
         accessorKey: "nama",
         header: "nama",
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Jenis Kegiatan Pendukung"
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
