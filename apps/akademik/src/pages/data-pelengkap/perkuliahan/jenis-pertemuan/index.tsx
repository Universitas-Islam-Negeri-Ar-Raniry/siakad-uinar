import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { JenisPertemuan } from "@/lib/types/jenis_pertemuan";
import type { CellContext } from "@tanstack/react-table";
import { Check, Plus, X } from "lucide-react";
import { Link } from "react-router-dom";

const endpoint = "/data-pelengkap/perkuliahan/jenis-pertemuan";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<JenisPertemuan>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<JenisPertemuan, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         accessorKey: "nama",
         header: "nama",
      },
      {
         accessorKey: "nama_singkat",
         header: "singkatan",
      },
      {
         accessorKey: "masuk_persentase_presensi",
         header: "masuk persentase presensi",
         cell: ({ getValue }: CellContext<JenisPertemuan, unknown>) => {
            return getValue() === "IYA" ? <Check className="mx-auto" /> : <X className="mx-auto" />;
         },
         meta: {
            className: "text-center",
         },
      },
      {
         accessorKey: "termasuk_ujian",
         header: "termasuk ujian",
         cell: ({ getValue }: CellContext<JenisPertemuan, unknown>) => {
            return getValue() === "IYA" ? <Check className="mx-auto" /> : <X className="mx-auto" />;
         },
         meta: {
            className: "text-center",
         },
      },
      {
         accessorKey: "jenis",
         header: "jenis",
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Jenis Pertemuan"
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
