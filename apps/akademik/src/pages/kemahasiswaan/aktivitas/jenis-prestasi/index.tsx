import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";
import { endpoint } from "./utils";
import type { JenisPrestasi } from "@/lib/types/jenis_prestasi";

export default function Index() {
   return <CardTable title="Jenis Prestasi" endpoint={endpoint} columns={columns} />;
}

const columns = defineColumns<JenisPrestasi>()([
   {
      accessorKey: "id",
      header: "kode",
      meta: {
         className: "text-center w-20",
      },
   },
   {
      accessorKey: "nama",
      header: "nama",
   },
]);
