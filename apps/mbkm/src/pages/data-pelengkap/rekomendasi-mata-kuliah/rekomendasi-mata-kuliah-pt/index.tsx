import CardTable from "@/components/card-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { defineColumns } from "@/lib/define-columns";
import { joinNullable } from "@/lib/utils";
import { Plus } from "lucide-react";
import { lazy, useState } from "react";
import { Link } from "react-router-dom";
import { BoneSuspense } from "boneyard-js/react";
import { defaultParams, endpoint, type Params } from "./utils";
import type { KurikulumMbkmPt } from "@/lib/types/kurikulum_mbkm_pt";

const Filter = lazy(() => import("./component/filter"));

export default function Index() {
   const [search, setSearch] = useState<string>("");
   const [params, setParams] = useState<Params>(defaultParams);

   const handleSearch = () => {
      setParams((prev) => ({ ...prev, search }));
   };

   return (
      <CardTable
         title="Rekomendasi Mata Kuliah Perguruan Tinggi"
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
            <BoneSuspense name="data_pelengkap_rekomendasi_mata_kuliah_pt_filter">
               <Filter search={search} setSearch={setSearch} handleSearch={handleSearch} params={params} setParams={setParams} />
            </BoneSuspense>
         }
      />
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<KurikulumMbkmPt>()([
      {
         accessorKey: "id",
         cell: ({ getValue }) => {
            return <DataTableAction url={endpoint} id={String(getValue())} onDelete={onDelete} useDetail={false} />;
         },
         meta: {
            className: "w-25 text-center",
         },
      },
      {
         header: "perguruan tinggi",
         accessorKey: "all_pt.nama",
      },
      {
         header: "program studi asal",
         accessorKey: "program_studi.nama",
         cell: ({ row }) => joinNullable(row.original.program_studi?.tingkat_pend?.jenjang, row.original.program_studi?.nama),
      },
      {
         header: "tahun kurikulum asal",
         accessorKey: "tahun_kurikulum.tahun",
         meta: { className: "text-center" },
      },
      {
         header: "kode mata kuliah",
         accessorKey: "matakuliah_kurikulum.matakuliah.kode",
      },
      {
         header: "mata kuliah",
         accessorKey: "matakuliah_kurikulum.matakuliah.nama",
      },
      {
         header: "sks",
         accessorKey: "matakuliah_kurikulum.matakuliah.sks",
         meta: {
            className: "text-center",
         },
      },
      {
         header: "semester",
         accessorKey: "matakuliah_kurikulum.semester",
         meta: {
            className: "text-center",
         },
      },
   ]);
