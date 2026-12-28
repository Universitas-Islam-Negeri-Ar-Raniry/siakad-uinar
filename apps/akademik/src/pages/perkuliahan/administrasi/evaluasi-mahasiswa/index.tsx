import CardTable from "@/components/card-table";
import { defineColumns } from "@/lib/define-columns";
import { defaultParams, endpoint, type EvaluasiMahasiswa, type Params } from "./utils";
import { formatSemester, joinNullable } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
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
         title="Evaluasi Mahasiswa Aktif"
         endpoint={endpoint}
         columns={columns}
         searchNode={
            <BoneSuspense name="perkuliahan_administrasi_evaluasi_mahasiswa_filter">
               <Filter search={search} setSearch={setSearch} params={params} setParams={setParams} handleSearch={handleSearch} />
            </BoneSuspense>
         }
         params={params}
      />
   );
}

const columns = defineColumns<EvaluasiMahasiswa>()([
   {
      header: "nim",
      accessorKey: "nim",
   },
   {
      accessorKey: "nama_mahasiswa",
      header: "nama mahasiswa",
   },
   {
      header: "program studi",
      cell: ({ row }) => {
         const { original } = row;
         return joinNullable(original?.jenjang_prodi, original?.nama_prodi);
      },
   },
   {
      header: "periode masuk",
      accessorKey: "periode_masuk",
   },
   {
      header: "masa studi",
      cell: ({ row }) => {
         const { original } = row;
         return formatSemester(Number(original?.masa_studi));
      },
   },
   {
      header: "semester",
      meta: { className: "text-center" },
      cell: ({ row }) => {
         const { original } = row;
         return `${original?.semester} / (${original?.masa_studi} - ${original?.max_studi})`;
      },
   },
   {
      header: "sks lulus",
      accessorKey: "total_sks_lulus",
      meta: { className: "text-center" },
   },
   {
      header: "ipk",
      accessorKey: "ipk_lulus",
      meta: { className: "text-center" },
   },
   {
      header: "status",
      cell: ({ row }) => {
         const { original } = row;

         const lama_studi = Number(original?.lama_studi);
         const masa_studi = Number(original?.masa_studi);
         const max_studi = Number(original?.max_studi);
         const total_sks_lulus = Number(original?.total_sks_lulus);
         const ipk_lulus = Number(original?.ipk_lulus);

         let status = "Aman";

         if (lama_studi > max_studi) {
            status = "Melebihi Masa Studi";
         } else if (lama_studi > masa_studi) {
            status = "Potensi DO";
         } else if (total_sks_lulus < 0) {
            status = "Evaluasi SKS";
         } else if (ipk_lulus < 2.0) {
            status = "IPK < 2";
         }

         const statusConfig = {
            Aman: {
               className: "bg-green-100 text-green-700 border-green-200",
            },
            "Evaluasi SKS": {
               className: "bg-yellow-100 text-yellow-700 border-yellow-200",
            },
            "IPK < 2": {
               className: "bg-orange-100 text-orange-700 border-orange-200",
            },
            "Potensi DO": {
               className: "bg-red-100 text-red-700 border-red-200",
            },
            "Melebihi Masa Studi": {
               className: "bg-red-200 text-red-800 border-red-300",
            },
         } as const;

         const config = statusConfig[status as keyof typeof statusConfig];

         return (
            <Badge variant="outline" className={config.className}>
               {status}
            </Badge>
         );
      },
   },
]);
