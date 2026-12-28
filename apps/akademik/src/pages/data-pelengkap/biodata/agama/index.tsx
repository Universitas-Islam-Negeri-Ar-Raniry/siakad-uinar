import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";
import type { Agama } from "@/lib/types/agama";

const endpoint = "/data-pelengkap/biodata/agama";

const columns = () =>
   defineColumns<Agama>()([
      {
         accessorKey: "id",
         header: "id",
         meta: {
            headerClassName: "w-20 text-center",
            className: "w-20 text-center",
         },
      },
      {
         accessorKey: "nama",
         header: "nama",
      },
   ]);

export default function Index() {
   return <CardTable title="Agama" endpoint={endpoint} columns={columns} />;
}
