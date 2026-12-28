import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";
import type { Penghasilan } from "@/lib/types/penghasilan";

const endpoint = "/data-pelengkap/biodata/penghasilan";

const columns = () =>
   defineColumns<Penghasilan>()([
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
   return <CardTable title="Penghasilan" endpoint={endpoint} columns={columns} />;
}
