import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";
import type { Pengumuman } from "@/lib/types/pengumuman";
import { timeAgo } from "@/lib/utils";
import { Megaphone } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint, getUnitName } from "./utils";

const columns = defineColumns<Pengumuman>()([
   {
      header: "waktu",
      cell: ({ row }) => timeAgo(row.original.create_at),
      meta: {
         className: "text-center w-50",
      },
   },
   {
      header: "judul",
      cell: ({ row }) => {
         const { original } = row;

         return (
            <div className="flex items-center gap-2">
               <Link to={`${endpoint}/detail/${original.id}`} className="hover:underline">
                  {original.judul}
               </Link>
            </div>
         );
      },
   },
   {
      header: "unit",
      cell: ({ row }) => {
         const { fakultas, program_studi } = row.original;
         return getUnitName(fakultas, program_studi);
      },
   },
]);

export default function Index() {
   return (
      <CardTable
         title="Pengumuman"
         section={{
            icon: Megaphone,
            title: "Pengumuman Terbaru",
            description: "Informasi dari universitas, fakultas, dan program studi Anda.",
         }}
         endpoint={endpoint}
         columns={columns}
      />
   );
}
