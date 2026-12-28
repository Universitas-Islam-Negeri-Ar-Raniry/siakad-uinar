import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";
import type { Wilayah } from "@/lib/types/wilayah";

const endpoint = "/data-pelengkap/wilayah/provinsi";

const columns = () =>
   defineColumns<Wilayah>()([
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
         header: "nama provinsi",
      },
      {
         accessorKey: "negara.nama",
         header: "negara",
      },
   ]);

export default function Index() {
   return <CardTable title="Provinsi" endpoint={endpoint} columns={columns} />;
}
