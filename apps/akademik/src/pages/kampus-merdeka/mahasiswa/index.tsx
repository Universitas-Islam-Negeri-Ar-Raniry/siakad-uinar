import CardTable from "@/components/card-table";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { endpoint } from "./utils";

export default function Index() {
   return (
      <CardTable
         title="Bidang Ilmu"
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

const columns = defineColumns()([
   {
      header: "nim",
   },
   {
      header: "nama mahasiswa",
   },
   {
      header: "perguruan tinggi asal",
   },
   {
      header: "program studi asal",
   },
   {
      header: "periode mbkm masuk",
   },
   {
      header: "program studi tujuan",
   },
   {
      header: "status",
   },
]);
