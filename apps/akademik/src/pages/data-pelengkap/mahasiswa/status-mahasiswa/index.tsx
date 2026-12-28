import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";
import type { StatusMahasiswa } from "@/lib/types/status_mahasiswa";

const endpoint = "/data-pelengkap/mahasiswa/status-mahasiswa";

const columns = () =>
   defineColumns<StatusMahasiswa>()([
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
   return <CardTable title="Status Mahasiswa" endpoint={endpoint} columns={columns} />;
}
