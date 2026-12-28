import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";
import type { Wilayah } from "@/lib/types/wilayah";

const endpoint = "/data-pelengkap/wilayah/kabupaten-kota";

const columns = () =>
   defineColumns<Wilayah>()([
      {
         accessorKey: "id",
         header: "id",
         meta: {
            headerClassName: "text-center w-20",
            className: "text-center-w-20",
         },
      },
      {
         accessorKey: "nama",
         header: "nama kabupaten/kota",
      },
      {
         accessorKey: "wilayah.nama",
         header: "provinsi",
      },
   ]);

export default function Index() {
   return <CardTable title="Kabupaten/Kota" endpoint={endpoint} columns={columns} />;
}
