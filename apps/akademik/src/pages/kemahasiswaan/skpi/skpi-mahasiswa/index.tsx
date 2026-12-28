import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, type DatatableRow, type Params } from "./utils";
import { getFirstArrayItem, joinNullable } from "@/lib/utils";
import { lazy, useState } from "react";
import { BoneSuspense } from "boneyard-js/react";
import { StatusBadge } from "@/components/status-badge";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Params>(defaultParams);

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search }));
   };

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
         params={params}
         searchNode={
            <BoneSuspense name="kemahasiswaan_skpi_skpi_mahasiswa_filter">
               <Filter params={params} setSearch={setSearch} handleSearch={handleSearch} search={search} setParams={setParams} />
            </BoneSuspense>
         }
      />
   );
}

const columns = defineColumns<DatatableRow>()([
   {
      accessorKey: "id",
      cell: ({ getValue }) => {
         return <DataTableAction url={endpoint} id={String(getValue())} useEdit={false} useDelete={false} />;
      },
      meta: {
         className: "text-center",
      },
   },
   {
      header: "nim",
      accessorKey: "nim",
   },
   {
      header: "nama mahasiswa",
      accessorKey: "mahasiswa.nama_mahasiswa",
   },
   {
      header: "angkatan",
      meta: { className: "text-center" },
      accessorKey: "angkatan",
   },
   {
      header: "program studi",
      cell: ({ row }) => {
         const { original } = row;
         return joinNullable(original?.program_studi?.tingkat_pend?.jenjang, original?.program_studi?.nama);
      },
   },
   {
      header: "ipk",
      meta: { className: "text-center" },
      cell: ({ row }) => {
         const { original } = row;
         const statusSemester = getFirstArrayItem(original?.status_semester);

         return statusSemester?.ipk_lulus;
      },
   },
   {
      header: "mk. tidak lulus",
      meta: { className: "text-center", tooltip: "Mata Kuliah Tidak Lulus" },
      accessorKey: "matkul_tidak_lulus",
   },
   {
      header: "tagihan",
      meta: { className: "text-center" },
   },
   {
      header: "sks lulus",
      meta: { className: "text-center" },
      cell: ({ row }) => {
         const { original } = row;
         const statusSemester = getFirstArrayItem(original?.status_semester);

         return statusSemester?.sks_lulus;
      },
   },
   {
      header: "sisa mk. wajib",
      meta: { className: "text-center", tooltip: "Sisa Mata Kuliah Wajib" },
      accessorKey: "matkul_wajib_belum_diambil",
   },
   {
      header: "lulus skripsi",
      meta: { className: "text-center" },
      cell: ({ row }) => {
         const { original } = row;
         const tugas_akhir = original?._count?.tugas_akhir > 0;

         return <StatusBadge status={tugas_akhir ? "IYA" : "TIDAK"} />;
      },
   },
]);
