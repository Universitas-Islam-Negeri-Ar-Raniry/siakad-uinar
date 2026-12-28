import CardTable from "@/components/card-table";
import { endpoint } from "./utils";
import type { KalenderAkademik } from "@/lib/types/kalender_akademik";
import { defineColumns } from "@/lib/define-columns";
import DataTableAction from "@/components/data-table-action";
import { formatTanggalID } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<KalenderAkademik>()([
      {
         header: "aksi",
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.id);

            return <DataTableAction url={endpoint} id={id} useDetail={false} onDelete={onDelete} />;
         },
         meta: {
            className: "text-center w-20",
         },
      },
      {
         header: "tanggal mulai",
         cell: ({ row }) => {
            const { original } = row;
            return formatTanggalID(original.tanggal_mulai);
         },
      },
      {
         header: "tanggal selesai",
         cell: ({ row }) => {
            const { original } = row;
            return formatTanggalID(original.tanggal_selesai);
         },
      },
      {
         header: "jenis kegiatan",
         accessorKey: "kegiatan_akademik.nama",
      },
      {
         header: "keterangan",
         accessorKey: "keterangan",
      },
      {
         header: "libur",
         accessorKey: "libur_akademik.nama",
      },
      {
         header: "periode",
         accessorKey: "periode.nama",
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
