import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";
import type { JenisTinggal } from "@/lib/types/jenis_tinggal";

const endpoint = "/data-pelengkap/mahasiswa/jenis-tinggal";

const columns = () =>
   defineColumns<JenisTinggal>()([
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
   return <CardTable title="Jenis Tinggal" endpoint={endpoint} columns={columns} />;
}
