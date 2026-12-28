import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import type { KalenderAkademik } from "@/lib/types/kalender_akademik";
import { formatTanggalID } from "@/lib/utils";
import type { CellContext } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";

const endpoint = "/data-pelengkap/perguruan-tinggi/kalender-akademik";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<KalenderAkademik>()([
      {
         accessorKey: "id",
         cell: ({ getValue }: CellContext<KalenderAkademik, unknown>) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         accessorKey: "periode.nama",
         header: "periode",
      },
      {
         header: "tanggal mulai",
         cell: ({ row }: CellContext<KalenderAkademik, unknown>) => {
            const { original } = row;
            return formatTanggalID(original.tanggal_mulai);
         },
      },
      {
         header: "tanggal selesai",
         cell: ({ row }: CellContext<KalenderAkademik, unknown>) => {
            const { original } = row;
            return formatTanggalID(original.tanggal_selesai);
         },
      },
      {
         accessorKey: "kegiatan_akademik.nama",
         header: "jenis kegiatan",
      },
      {
         accessorKey: "keterangan",
         header: "keterangan",
      },
      {
         accessorKey: "libur_akademik.nama",
         header: "libur",
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Kalender Akademik"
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
