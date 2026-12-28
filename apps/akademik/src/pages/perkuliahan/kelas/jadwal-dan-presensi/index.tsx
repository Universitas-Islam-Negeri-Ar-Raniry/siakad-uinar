import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, type KelasKuliahJadwalRow, type Params } from "./utils";
import { joinNullable } from "@/lib/utils";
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
         title="Jadwal & Presensi"
         endpoint={endpoint}
         columns={columns}
         cardAction={
            <Button asChild>
               <Link to={`${endpoint}/forms`}>
                  <Plus /> Tambah
               </Link>
            </Button>
         }
         searchNode={
            <BoneSuspense name="perkuliahan_kelas_jadwal_dan_presensi_filter">
               <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={setParams} />
            </BoneSuspense>
         }
         params={params}
      />
   );
}

const columns = defineColumns<KelasKuliahJadwalRow>()([
   {
      accessorKey: "id",
      cell: ({ getValue }) => {
         return <DataTableAction url={endpoint} id={String(getValue())} useDelete={false} useEdit={false} />;
      },
      meta: {
         className: "w-25 text-center",
      },
   },
   {
      header: "jadwal",
      cell: ({ row }) => {
         const { original } = row;
         return joinNullable(String(original?.jam_mulai?.waktu), String(original?.jam_selesai?.waktu));
      },
   },
   {
      header: "matakuliah",
      meta: { className: "text-center" },
      columns: [
         {
            header: "kode",
            accessorKey: "kelas_kuliah.matakuliah.kode",
         },
         {
            header: "nama",
            accessorKey: "kelas_kuliah.matakuliah.nama",
         },
         {
            header: "sks",
            accessorKey: "kelas_kuliah.matakuliah.sks",
            meta: { className: "text-center" },
         },
      ],
   },
   {
      header: "jenis",
      cell: ({ row }) => {
         const { original } = row;
         return (
            <>
               {original?.jenis_pertemuan?.nama}
               <br />
               {joinNullable(original?.ruang_kuliah?.kode, original?.ruang_kuliah?.nama, original?.ruang_kuliah?.keterangan)}
            </>
         );
      },
   },
   {
      header: "kelas",
      accessorKey: "kelas_kuliah.nama",
      meta: { className: "text-center" },
   },
   {
      header: "program studi",
      cell: ({ row }) => {
         const { original } = row;
         return joinNullable(original?.kelas_kuliah?.program_studi?.tingkat_pend?.jenjang, original?.kelas_kuliah?.program_studi?.nama);
      },
   },
   {
      header: "pengajar",
      cell: ({ row }) => {
         const { original } = row;
         return (
            <>
               {original?.kelas_kuliah_dosen_pengajar?.nip_dosen_pengajar}
               <br />
               {original?.kelas_kuliah_dosen_pengajar?.nama_dosen_pengajar}
            </>
         );
      },
   },
   {
      header: "pert.",
      meta: {
         tooltip: "Pertemuan ke",
         className: "text-center",
      },
      accessorKey: "sesi",
   },
   {
      header: "presensi",
      meta: { className: "text-center" },
      cell: ({ row }) => {
         const { original } = row;
         return `${original?.mahasiswa_hadir}/${original?.peserta_kelas}`;
      },
   },
   {
      header: "status",
      meta: { className: "text-center" },
      cell: ({ row }) => {
         const { original } = row;
         return <StatusBadge status={original?.status_jadwal} />;
      },
   },
]);
