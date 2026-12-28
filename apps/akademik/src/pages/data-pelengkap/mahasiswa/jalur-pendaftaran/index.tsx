import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { BidangIlmu } from "@/lib/types/bidang_ilmu";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

const endpoint = "/data-pelengkap/mahasiswa/jalur-pendaftaran";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<BidangIlmu>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<BidangIlmu, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         accessorKey: "nama",
         header: "nama",
      },
      {
         accessorKey: "jalur_masuk.nama",
         header: "jalur masuk",
      },
      {
         accessorKey: "jenis_pendaftaran.nama",
         header: "jenis pendaftaran",
      },
      {
         accessorKey: "keterangan",
         header: "keterangan",
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Jalur Pendaftaran"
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
