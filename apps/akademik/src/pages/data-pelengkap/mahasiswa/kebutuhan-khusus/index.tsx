import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";
import type { KebutuhanKhusus } from "@/lib/types/kebutuhan_khusus";

const endpoint = "/data-pelengkap/mahasiswa/kebutuhan-khusus";

const columns = () =>
   defineColumns<KebutuhanKhusus>()([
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
   return <CardTable title="Kebutuhan Khusus" endpoint={endpoint} columns={columns} />;
}
