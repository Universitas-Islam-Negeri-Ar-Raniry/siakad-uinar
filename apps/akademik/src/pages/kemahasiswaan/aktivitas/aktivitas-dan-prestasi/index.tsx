import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, type Params } from "./utils";
import type { AktivitasPrestasi } from "@/lib/types/aktivitas_prestasi";
import { formatTanggalID, joinNullable } from "@/lib/utils";
import { StatusBadge } from "@/components/status-badge";
import { lazy, useState } from "react";
import { BoneSuspense } from "boneyard-js/react";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Params>(defaultParams);

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search }));
   };

   return (
      <CardTable
         title="Aktivitas Dan Prestasi"
         endpoint={endpoint}
         columns={columns}
         cardAction={
            <Button asChild>
               <Link to={`${endpoint}/forms`}>
                  <Plus /> Tambah
               </Link>
            </Button>
         }
         params={params}
         searchNode={
            <BoneSuspense name="kemahasiswaan_aktivitas_aktivitas_dan_prestasi_filter">
               <Filter search={search} setSearch={setSearch} params={params} setParams={setParams} handleSearch={handleSearch} />
            </BoneSuspense>
         }
      />
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<AktivitasPrestasi>()([
      {
         accessorKey: "id",
         cell: ({ getValue }) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         header: "periode",
         accessorKey: "periode.nama",
      },
      {
         header: "nim",
         accessorKey: "riwayat_pendidikan.nim",
      },
      {
         header: "nama",
         accessorKey: "riwayat_pendidikan.mahasiswa.nama_mahasiswa",
      },
      {
         header: "program studi",
         cell: ({ row }) => {
            const { original } = row;
            return joinNullable(
               original?.riwayat_pendidikan?.program_studi?.tingkat_pend?.jenjang,
               original?.riwayat_pendidikan?.program_studi?.nama,
            );
         },
      },
      {
         header: "nama aktivitas",
         accessorKey: "nama_aktivitas",
      },
      {
         header: "tanggal",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return formatTanggalID(original?.tanggal_mulai);
         },
      },
      {
         header: "poin",
         meta: { className: "text-center" },
         accessorKey: "kelompok_aktivitas_mahasiswa.poin",
      },
      {
         header: "valid",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return <StatusBadge status={original?.valid} />;
         },
      },
      {
         header: "skpi",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return <StatusBadge status={original?.tampil_di_skpi} />;
         },
      },
   ]);
