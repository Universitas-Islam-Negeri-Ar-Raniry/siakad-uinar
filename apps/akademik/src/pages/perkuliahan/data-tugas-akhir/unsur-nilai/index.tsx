import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "./utils";
import type { UnsurNilaiTugasAkhir } from "@/lib/types/unsur_nilai_tugas_akhir";

export default function Index() {
   const columns = (onDelete: (id: string) => void) =>
      defineColumns<UnsurNilaiTugasAkhir>()([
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
            accessorKey: "kode",
            header: "kode",
            meta: {
               className: "text-center w-50",
            },
         },
         {
            accessorKey: "nama",
            header: "nama",
         },
      ]);

   return (
      <CardTable
         title="Unsur Nilai Tugas Akhir"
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
