import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { endpoint } from "../../utils";
import type { SkalaNilaiKurikulum } from "@/lib/types/skala_nilai_kurikulum";
import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { defineColumns } from "@/lib/define-columns";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import Forms from "./forms";

const columns = defineColumns<SkalaNilaiKurikulum>()([
   {
      header: "aksi",
      cell: ({ row }) => {
         const { original } = row;

         return <DataTableAction useDetail={false} useDelete={false} customEditButton={<Forms original={original} />} />;
      },
      meta: {
         className: "text-center w-20",
      },
   },
   {
      header: "grade",
      accessorKey: "skala_nilai.grade",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "bobot",
      accessorKey: "bobot",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "nilai bawah",
      accessorKey: "nilai_bawah",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "nilai atas",
      accessorKey: "nilai_atas",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "keterangan",
      accessorKey: "keterangan",
   },
   {
      header: "default",
      meta: {
         className: "text-center",
      },
      cell: ({ row }) => {
         const { original } = row;
         const { is_default } = original;

         return (
            is_default === "IYA" && (
               <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                  <Check className="text-emerald-600" />
                  Nilai Default
               </Badge>
            )
         );
      },
   },
]);

export default function Index({ id_kurikulum_prodi, id_tahun_kurikulum }: { id_kurikulum_prodi: string; id_tahun_kurikulum: string }) {
   const { content, isLoading } = useGetQueryDetail<SkalaNilaiKurikulum[]>({
      endpoint,
      id: "skala-nilai",
      params: {
         id_kurikulum_prodi,
         id_tahun_kurikulum,
      },
   });

   if (isLoading) {
      return <div>loading...</div>;
   }

   return (
      <FieldSet className="mt-4">
         <FieldGroup className="gap-3">
            <DataTable usePagination={false} columns={columns} data={content ?? []} total={content.length ?? 0} />
         </FieldGroup>
      </FieldSet>
   );
}
