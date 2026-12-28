import CardTable from "@/components/card-table";
import { endpoint } from "./utils";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { defineColumns } from "@/lib/define-columns";
import type { ProposalTugasAkhir } from "@/lib/types/proposal_tugas_akhir";
import { StatusProposalBadge } from "@/components/status-proposal-badge";
import { formatTanggalID } from "@/lib/utils";
import DataTableAction from "@/components/data-table-action";

const columns = (onDelete: (id: string) => void) =>
   defineColumns<ProposalTugasAkhir>()([
      {
         header: "aksi",
         meta: { className: "text-center w-10" },
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.id);

            return <DataTableAction url={endpoint} id={id} onDelete={onDelete} />;
         },
      },
      {
         header: "nim",
         accessorKey: "riwayat_pendidikan.nim",
      },
      {
         header: "nim",
         accessorKey: "riwayat_pendidikan.mahasiswa.nama_mahasiswa",
      },
      {
         header: "judul tugas akhir",
         accessorKey: "judul",
      },
      {
         header: "topik",
         accessorKey: "topik",
      },
      {
         header: "pembimbing",
      },
      {
         header: "tgl. pengajuan",
         cell: ({ row }) => {
            const { original } = row;
            return formatTanggalID(original.tanggal_pengajuan);
         },
      },
      {
         header: "status",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;

            return <StatusProposalBadge status={original.status} />;
         },
      },
   ]);

export default function Index() {
   return (
      <CardTable
         title="Proposal Tugas Akhir"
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
