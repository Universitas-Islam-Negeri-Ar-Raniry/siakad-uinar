import CardTable from "@/components/card-table";
import { endpoint } from "./utils";
import { defineColumns } from "@/lib/define-columns";
import type { AturanProposal } from "@/lib/types/aturan_proposal";
import DataTableAction from "@/components/data-table-action";
import { joinNullable } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<
      AturanProposal & {
         _count: {
            tahap_aturan_proposal: number;
         };
      }
   >()([
      {
         header: "aksi",
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.id);

            return <DataTableAction url={endpoint} id={id} onDelete={onDelete} />;
         },
         meta: {
            className: "text-center w-20",
         },
      },
      {
         header: "periode",
         accessorKey: "periode.nama",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "program studi",
         cell: ({ row }) => {
            const { original } = row;

            return joinNullable(original.program_studi.tingkat_pend.jenjang, original.program_studi.nama);
         },
      },
      {
         header: "jenis aktivitas",
         accessorKey: "jenis_aktivitas_mahasiswa.nama",
      },
      {
         header: "minimal sks lulus",
         meta: { className: "text-center" },
         cell: ({ row }) => row.original.minimal_sks_lulus ?? "-",
      },
      {
         header: "keterangan",
         cell: ({ row }) => {
            const { original } = row;

            const jumlah = original._count.tahap_aturan_proposal;

            if (jumlah > 0) {
               return `Terdapat ${jumlah} tahap`;
            } else {
               return "Belum ada tahap";
            }
         },
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Pengaturan Tahap dan Syarat Ujian"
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
