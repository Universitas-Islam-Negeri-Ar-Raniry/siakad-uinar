import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";
import { endpoint } from "./utils";
import type { TingkatPrestasi } from "@/lib/types/tingkat_prestasi";

export default function Index() {
   return <CardTable title="Tingkat Prestasi" endpoint={endpoint} columns={columns} />;
}

const columns = defineColumns<TingkatPrestasi>()([
   {
      header: "kode",
      accessorKey: "id",
      meta: { className: "text-center w-20" },
   },
   {
      accessorKey: "nama",
      header: "nama",
   },
]);
