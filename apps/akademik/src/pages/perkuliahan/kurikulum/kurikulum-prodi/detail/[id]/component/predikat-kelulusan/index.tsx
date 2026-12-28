import { DataTable } from "@/components/data-table";
import { useGetQuery } from "@/hooks/use-get-query";
import { defineColumns } from "@/lib/define-columns";
import type { PredikatKelulusan } from "@/lib/types/predikat_kelulusan";
import { endpoint } from "../../utils";

export default function Index({ id_kurikulum_prodi }: { id_kurikulum_prodi: string }) {
   const { results, isLoading } = useGetQuery<PredikatKelulusan>({
      endpoint: `${endpoint}/predikat-kelulusan`,
      params: { id_kurikulum_prodi },
      usePagination: false,
   });

   if (isLoading) {
      return <div>loading...</div>;
   }

   return <DataTable className="mt-4" usePagination={false} total={results.length ?? 0} data={results ?? []} columns={columns} />;
}

const columns = defineColumns()([
   {
      header: "kode",
      meta: { className: "text-center" },
      accessorKey: "kode",
   },
   {
      header: "nama predikat (ind)",
      accessorKey: "nama_id",
   },
   {
      header: "nama predikat (eng)",
      accessorKey: "nama_en",
   },
   {
      header: "ipk minimal",
      meta: { className: "text-center" },
      accessorKey: "ipk_minimal",
   },
   {
      header: "ipk maksimal",
      meta: { className: "text-center" },
      accessorKey: "ipk_maksimal",
   },
   {
      header: "masa studi",
      meta: { className: "text-center" },
      accessorKey: "masa_studi",
   },
]);
