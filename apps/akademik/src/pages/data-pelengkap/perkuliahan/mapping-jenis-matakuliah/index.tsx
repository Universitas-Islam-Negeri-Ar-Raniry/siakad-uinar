import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { MappingJenisMatakuliah } from "@/lib/types/mapping_jenis_matakuliah";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

const endpoint = "/data-pelengkap/perkuliahan/mapping-jenis-matakuliah";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<MappingJenisMatakuliah>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<MappingJenisMatakuliah, unknown>) => {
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
         accessorKey: "jenis_matakuliah.nama",
         header: "jenis mata kuliah",
      },
      {
         accessorKey: "jenis_aktivitas_mahasiswa.nama",
         header: "jenis aktivitas",
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Mapping Jenis Mata Kuliah"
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
