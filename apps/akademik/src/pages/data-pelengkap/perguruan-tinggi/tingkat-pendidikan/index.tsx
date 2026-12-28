import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { defineColumns } from "@/lib/define-columns";
import type { TingkatPend } from "@/lib/types/tingkat_pend";
import { joinNullable } from "@/lib/utils";
import type { CellContext } from "@tanstack/react-table";

const endpoint = "/data-pelengkap/perguruan-tinggi/tingkat-pendidikan";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<TingkatPend>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<TingkatPend, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} useDelete={false} />;
         },
         meta: {
            className: "w-10 text-center",
         },
      },
      {
         header: "jenjang",
         cell: ({ row }: CellContext<TingkatPend, unknown>) => {
            const { original } = row;
            return joinNullable(original.jenjang, original.keterangan);
         },
      },
      {
         accessorKey: "masa_studi",
         header: "masa studi (smt)",
         meta: {
            className: "text-center",
         },
      },
      {
         accessorKey: "max_cuti",
         header: "max. cuti (smt)",
         meta: {
            className: "text-center",
         },
      },
      {
         accessorKey: "max_studi",
         header: "max. studi (smt)",
         meta: {
            className: "text-center",
         },
      },
   ]);

export default function Index() {
   return <CardTable title="Tingkat Pendidikan Universitas" endpoint={endpoint} columns={columns} />;
}
