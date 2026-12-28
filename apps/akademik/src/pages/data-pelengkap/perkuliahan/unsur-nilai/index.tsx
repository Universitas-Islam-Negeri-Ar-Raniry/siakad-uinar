import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { UnsurNilai } from "@/lib/types/unsur_nilai";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

const endpoint = "/data-pelengkap/perkuliahan/unsur-nilai";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<UnsurNilai>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<UnsurNilai, unknown>) => {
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
      {
         accessorKey: "nama_singkat",
         header: "singkatan",
      },
      {
         accessorKey: "kelompok_unsur_nilai.nama",
         header: "kelompok unsur",
      },
      {
         accessorKey: "metode_evaluasi.nama",
         header: "metode evaluasi",
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Unsur Nilai"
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
