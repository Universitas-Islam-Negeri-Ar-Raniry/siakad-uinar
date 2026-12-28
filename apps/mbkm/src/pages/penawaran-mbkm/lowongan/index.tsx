import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { formatTanggalID, joinNullable } from "@/lib/utils";
import { Plus } from "lucide-react";
import { lazy, useState } from "react";
import { Link } from "react-router-dom";
import { BoneSuspense } from "boneyard-js/react";
import { defaultParams, endpoint, type Params } from "./utils";
import type { LowonganMbkm } from "@/lib/types/lowongan_mbkm";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Params>(defaultParams);

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search }));
   };

   return (
      <CardTable
         title="Lowongan MBKM"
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
            <BoneSuspense name="penawaran_mbkm_lowongan_filter">
               <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={setParams} />
            </BoneSuspense>
         }
      />
   );
}

const formatTanggal = (value?: Date) => formatTanggalID(value, "dd MMM yyyy");

const columns = (onDelete: (id: string) => void) =>
   defineColumns<LowonganMbkm>()([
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
         header: "kode",
         accessorKey: "kode",
         meta: {
            className: "whitespace-nowrap",
         },
      },
      {
         header: "unit pengampu",
         accessorKey: "program_studi_lowongan_mbkm_id_unit_pengampuToprogram_studi.nama",
         cell: ({ row }) => {
            const unitPengampu = row.original.program_studi_lowongan_mbkm_id_unit_pengampuToprogram_studi;
            return joinNullable(unitPengampu?.tingkat_pend?.jenjang, unitPengampu?.nama);
         },
      },
      {
         header: "judul aktivitas",
         accessorKey: "judul",
         cell: ({ row }) => (
            <div className="whitespace-normal">
               <p className="font-semibold">{row.original.jenis_aktivitas_mahasiswa?.nama}</p>
               <p>{row.original.judul}</p>
            </div>
         ),
      },
      {
         header: "tanggal pelaksanaan",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { tanggal_mulai, tanggal_selesai, durasi_aktivitas } = row.original;

            return (
               <div className="whitespace-normal text-center">
                  <p>
                     {formatTanggal(tanggal_mulai)}
                     {tanggal_selesai && ` s.d. ${formatTanggal(tanggal_selesai)}`}
                  </p>
                  {durasi_aktivitas && <p>({durasi_aktivitas})</p>}
               </div>
            );
         },
      },
      {
         header: "instansi tujuan",
         cell: ({ row }) => (
            <div className="whitespace-normal">
               <p className="font-semibold">{row.original.instansi?.nama}</p>
               {row.original.instansi?.posisi_pekerjaan_mitra?.map((posisi) => (
                  <p key={posisi.id}>{posisi.posisi_pekerjaan?.nama}</p>
               ))}
            </div>
         ),
      },
      {
         header: "kuota",
         accessorKey: "kuota",
         cell: ({ row }) => {
            const kuota = Number(row.original.kuota);
            const sisaKuota = Number(row.original.sisa_kuota ?? kuota);

            return (
               <div>
                  <p>Kuota: {kuota}</p>
                  <p>Pendaftar: {kuota - sisaKuota}</p>
                  <p>Sisa Kuota: {sisaKuota}</p>
               </div>
            );
         },
      },
   ]);
