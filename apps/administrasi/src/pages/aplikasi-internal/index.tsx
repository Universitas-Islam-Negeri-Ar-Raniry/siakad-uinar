import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { daftarIzin, endpoint, type Aplikasi } from "./utils";

export default function Index() {
   return (
      <CardTable
         title="Aplikasi Internal"
         endpoint={endpoint}
         columns={columns}
         cardAction={
            <Button asChild>
               <Link to={`${endpoint}/forms`}>
                  <Plus /> Tambah
               </Link>
            </Button>
         }
      />
   );
}

const columns = defineColumns<Aplikasi>()([
   {
      header: "aksi",
      cell: ({ row }) => <DataTableAction url={endpoint} id={row.original.id} useDelete={false} />,
      meta: {
         className: "text-center w-20",
      },
   },
   {
      header: "nama",
      accessorKey: "nama",
   },
   {
      header: "penanggung jawab",
      accessorKey: "penanggung_jawab",
   },
   {
      header: "izin",
      cell: ({ row }) => (
         <div className="flex flex-wrap gap-1">
            {daftarIzin
               .filter((item) => row.original.izin.includes(item.id))
               .map((item) => (
                  <Badge key={item.id} variant="outline">
                     {item.title}
                  </Badge>
               ))}
         </div>
      ),
   },
   {
      header: "status",
      cell: ({ row }) =>
         row.original.aktif === "IYA" ? <Badge variant="secondary">Aktif</Badge> : <Badge variant="destructive">Nonaktif</Badge>,
   },
]);
