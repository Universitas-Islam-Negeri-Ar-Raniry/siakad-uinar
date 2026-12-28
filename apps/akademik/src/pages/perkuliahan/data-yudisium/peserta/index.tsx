import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { defaultParams, endpoint, type Params } from "./utils";
import type { PesertaYudisium } from "@/lib/types/peserta_yudisium";
import { formatTanggalID, joinNullable } from "@/lib/utils";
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
         title="Peserta Yudisium"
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
            <BoneSuspense name="perkuliahan_data_yudisium_peserta_filter">
               <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={setParams} />
            </BoneSuspense>
         }
      />
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<PesertaYudisium>()([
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
         header: "periode yudisium",
         cell: ({ row }) => {
            const { original } = row;
            return (
               <>
                  {original.periode_yudisium.nama}
                  <br />
                  {original.periode_yudisium.periode.nama}
               </>
            );
         },
      },
      {
         header: "mahasiswa",
         cell: ({ row }) => {
            const { original } = row;
            return (
               <>
                  {original.riwayat_pendidikan.mahasiswa?.nama_mahasiswa}
                  <br />
                  {original.riwayat_pendidikan.nim}
               </>
            );
         },
      },
      {
         header: "program studi",
         cell: ({ row }) => {
            const { original } = row;
            return joinNullable(
               original.riwayat_pendidikan.program_studi.tingkat_pend.jenjang,
               original.riwayat_pendidikan.program_studi.nama,
            );
         },
      },
      {
         header: "no. sk yudisium",
         meta: { tooltip: "Nomor SK Yudisium" },
         cell: ({ row }) => {
            const { original } = row;
            return (
               <>
                  {original.nomor_sk_yudisium}
                  <br />
                  {formatTanggalID(original.tanggal_sk_yudisium)}
               </>
            );
         },
      },
      {
         header: "no. ijazah/PISN",
         meta: { tooltip: "Nomor Ijazah " },
         cell: ({ row }) => {
            const { original } = row;
            return (
               <>
                  {original.nomor_ijazah_nasional}
                  <br />
                  {original.nomor_ijazah_pt}
               </>
            );
         },
      },
      {
         header: "smt",
         meta: { tooltip: "Semester", className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;

            const statusSemester = original.riwayat_pendidikan.status_semester;

            return statusSemester.length > 0 ? statusSemester[0]?.semester : "";
         },
      },
      {
         header: "sks",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;

            const statusSemester = original.riwayat_pendidikan.status_semester;

            return statusSemester.length > 0 ? statusSemester[0]?.sks_lulus : "";
         },
      },
      {
         header: "ipk",
         meta: { className: "text-center" },
         accessorKey: "ipk",
      },
      {
         header: "predikat",
         accessorKey: "predikat_kelulusan.nama_id",
      },
   ]);
