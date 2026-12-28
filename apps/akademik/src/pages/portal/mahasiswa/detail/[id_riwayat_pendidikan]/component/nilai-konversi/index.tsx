import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { endpoint } from "../../utils";
import { useGetQuery } from "@/hooks/use-get-query";
import type { MatakuliahKonversi } from "@/lib/types/matakuliah_konversi";
import { Skeleton } from "boneyard-js/react";

export default function Index({ id_riwayat_pendidikan }: { id_riwayat_pendidikan: string }) {
   const { results, isLoading } = useGetQuery<MatakuliahKonversi>({
      endpoint: `${endpoint}/nilai-konversi`,
      params: {
         id_riwayat_pendidikan,
      },
      usePagination: false,
   });

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
         <DataTable className="mt-4" usePagination={false} total={results.length} data={results} columns={columns} />
      </Skeleton>
   );
}

const columns = defineColumns()([
   {
      header: "no",
      meta: { className: "text-center" },
      cell: ({ row }) => {
         return row.index + 1;
      },
   },
   {
      header: "nilai asal",
      meta: { className: "text-center" },
      columns: [
         {
            header: "kode mk",
            accessorKey: "kode_mk_asal",
         },
         {
            header: "nama mk",
            accessorKey: "nama_mk_asal",
         },
         {
            header: "sks",
            meta: { className: "text-center" },
            accessorKey: "sks_mk_asal",
         },
         {
            header: "grade",
            meta: { className: "text-center" },
            accessorKey: "nilai_huruf_asal",
         },
      ],
   },
   {
      header: "nilai konversi",
      meta: { className: "text-center" },
      columns: [
         {
            header: "kode mk",
            accessorKey: "matakuliah_kurikulum.matakuliah.kode",
         },
         {
            header: "nama mk",
            accessorKey: "matakuliah_kurikulum.matakuliah.nama",
         },
         {
            header: "sks",
            meta: { className: "text-center" },
            accessorKey: "matakuliah_kurikulum.matakuliah.sks",
         },
         {
            header: "grade",
            meta: { className: "text-center" },
            accessorKey: "nilai_huruf",
         },
      ],
   },
]);
