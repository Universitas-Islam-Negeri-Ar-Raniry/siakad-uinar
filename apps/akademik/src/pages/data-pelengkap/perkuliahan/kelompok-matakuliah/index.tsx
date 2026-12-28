import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";

const endpoint = "/data-pelengkap/perkuliahan/kelompok-matakuliah";

const columns = () =>
   defineColumns()([
      {
         accessorKey: "id",
         header: "id",
         meta: {
            headerClassName: "w-25 text-center",
            className: "text-center",
         },
      },
      {
         accessorKey: "nama",
         header: "nama",
      },
   ]);

export default function Index() {
   return <CardTable title="Kelompok Mata Kuliah" endpoint={endpoint} columns={columns} />;
}
