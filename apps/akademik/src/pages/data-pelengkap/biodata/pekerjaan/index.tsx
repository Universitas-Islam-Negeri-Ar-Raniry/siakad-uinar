import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";
import type { Pekerjaan } from "@/lib/types/pekerjaan";

const endpoint = "/data-pelengkap/biodata/pekerjaan";

const columns = () =>
   defineColumns<Pekerjaan>()([
      {
         accessorKey: "id",
         header: "id",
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
   return <CardTable title="Pekerjaan" endpoint={endpoint} columns={columns} />;
}
