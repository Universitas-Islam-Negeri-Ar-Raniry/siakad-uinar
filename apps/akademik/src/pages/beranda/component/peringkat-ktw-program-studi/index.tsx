import { useGetQuery } from "@/hooks/use-get-query";
import { endpoint, type DetailRow, type FilterValues } from "../../utils";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { joinNullable } from "@/lib/utils";

export default function Index({ inputValue }: { inputValue: FilterValues }) {
   const { results, isLoading } = useGetQuery<DetailRow>({
      usePagination: false,
      endpoint: `${endpoint}/peringkat-ktw-program-studi`,
      params: inputValue,
   });

   if (isLoading) {
      return <div>loading...</div>;
   }

   return <DataTable data={results ?? []} columns={columns} usePagination={false} total={results.length ?? 0} />;
}

const columns = defineColumns<DetailRow>()([
   {
      header: "peringkat",
      cell: ({ row }) => row.index + 1,
      meta: { className: "text-center" },
   },
   {
      header: "program studi",
      cell: ({ row }) => {
         const { original } = row;
         return joinNullable(original.jenjang_prodi, original.nama_prodi);
      },
   },
   {
      header: "fakultas",
      accessorKey: "nama_fakultas",
   },
   {
      header: "total lulus",
      meta: { className: "text-center" },
      accessorKey: "total_lulus",
   },
   {
      header: "lulus ktw",
      meta: { className: "text-center" },
      accessorKey: "lulus_tepat_waktu",
   },
   {
      header: "rasio ktw",
      meta: { className: "text-center" },
      cell: ({ row }) => {
         const { original } = row;
         const { ktw_rate } = original;

         return `${ktw_rate?.toFixed(2)}%`;
      },
   },
   {
      header: "visualisasi (60%)",
      cell: ({ row }) => {
         const { original } = row;
         const { ktw_rate, diff_target_ktw } = original;
         return (
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-muted">
               <div className="h-full bg-primary" style={{ width: `${ktw_rate}%` }} />

               <div
                  className="absolute top-0 h-full bg-red-500"
                  style={{
                     left: `${ktw_rate}%`,
                     width: `${diff_target_ktw}%`,
                  }}
               />
            </div>
         );
      },
   },
]);
