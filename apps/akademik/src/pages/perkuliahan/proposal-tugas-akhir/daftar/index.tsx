import CardTable from "@/components/card-table";
import { defaultParams, endpoint, type Params } from "./utils";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { defineColumns } from "@/lib/define-columns";
import type { ProposalTugasAkhir } from "@/lib/types/proposal_tugas_akhir";
import { StatusProposalBadge } from "@/components/status-proposal-badge";
import { formatTanggalID } from "@/lib/utils";
import DataTableAction from "@/components/data-table-action";
import { BoneSuspense } from "boneyard-js/react";
import { lazy, useState } from "react";
import { useIsOperator } from "@/lib/akses-operator";

const Filter = lazy(() => import("./component/filter"));

const columns = (onDelete: (id: string) => void, isOperator: boolean) =>
   defineColumns<ProposalTugasAkhir>()([
      {
         header: "aksi",
         meta: { className: "text-center w-10" },
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.id);

            return <DataTableAction url={endpoint} id={id} onDelete={onDelete} useDelete={!isOperator} />;
         },
      },
      {
         header: "nim",
         accessorKey: "riwayat_pendidikan.nim",
      },
      {
         header: "nama mahasiswa",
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
   const isOperator = useIsOperator();
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Params>(defaultParams);

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search }));
   };

   return (
      <CardTable
         title="Proposal Tugas Akhir"
         endpoint={endpoint}
         columns={(onDelete) => columns(onDelete, isOperator)}
         params={params}
         searchNode={
            <BoneSuspense name="perkuliahan_data_tugas_akhir_referensi_filter">
               <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={setParams} />
            </BoneSuspense>
         }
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
