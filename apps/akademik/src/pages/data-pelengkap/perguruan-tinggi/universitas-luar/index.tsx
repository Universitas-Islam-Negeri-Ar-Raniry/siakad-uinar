import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";

const endpoint = "/data-pelengkap/perguruan-tinggi/universitas-luar";

const columns = () =>
   defineColumns()([
      {
         accessorKey: "kode",
         header: "kode",
      },
      {
         accessorKey: "nama",
         header: "nama",
      },
      {
         accessorKey: "nama_singkat",
         header: "singkatan",
      },
   ]);

export default function Index() {
   return <CardTable title="Universitas Luas" endpoint={endpoint} columns={columns} />;
}
