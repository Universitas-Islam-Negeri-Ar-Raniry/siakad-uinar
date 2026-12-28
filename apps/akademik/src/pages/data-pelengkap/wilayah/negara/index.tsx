import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";
import type { Negara } from "@/lib/types/negara";

const endpoint = "/data-pelengkap/wilayah/negara";

const columns = () =>
   defineColumns<Negara>()([
      {
         accessorKey: "id",
         header: "id",
         meta: {
            headerClassName: "text-center w-20",
            className: "text-center w-20",
         },
      },
      {
         accessorKey: "nama",
         header: "nama",
      },
   ]);

export default function Index() {
   return <CardTable title="Negara" endpoint={endpoint} columns={columns} />;
}
