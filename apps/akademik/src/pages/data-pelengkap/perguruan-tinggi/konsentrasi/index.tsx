import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { KonsentrasiProgramStudi } from "@/lib/types/konsentrasi_program_studi";
import { joinNullable } from "@/lib/utils";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

const endpoint = "/data-pelengkap/perguruan-tinggi/konsentrasi";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<KonsentrasiProgramStudi>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<KonsentrasiProgramStudi, unknown>) => {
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
         accessorKey: "nama_en",
         header: "nama (en)",
      },
      {
         header: "program studi",
         cell: ({ row }: CellContext<KonsentrasiProgramStudi, unknown>) => {
            const { original } = row;
            return joinNullable(original.program_studi.tingkat_pend.jenjang, original.program_studi.nama);
         },
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Konsentrasi Program Studi"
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
