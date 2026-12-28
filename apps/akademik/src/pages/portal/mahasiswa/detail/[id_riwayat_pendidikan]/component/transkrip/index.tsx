import { FieldGroup, FieldSet } from "@/components/ui/field";
import { endpoint, type DetailProps } from "../../utils";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { useGetQuery } from "@/hooks/use-get-query";
import TableFooter from "./table-footer";
import { Skeleton } from "boneyard-js/react";
import type { IyaTidak } from "@/lib/types/iya_tidak";

const columns = defineColumns()([
   {
      header: "no",
      cell: ({ row }) => row.index + 1,
      meta: {
         className: "text-center",
      },
   },
   {
      header: "kode",
      accessorKey: "kode",
   },
   {
      header: "nama mata kuliah",
      accessorKey: "nama",
   },
   {
      header: "smt",
      accessorKey: "semester",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "sks",
      accessorKey: "sks",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "grade",
      accessorKey: "nilai_huruf",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "nilai mutu",
      accessorKey: "nilai_indeks",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "bobot",
      accessorKey: "nilai_bobot",
      meta: {
         className: "text-center",
      },
   },
]);

export default function Index({ content }: { content: DetailProps }) {
   const { results: contentDetail, isLoading } = useGetQuery<{
      nilai_huruf: string;
      nilai_indeks: number;
      nilai_bobot: number;
      kode: string;
      nama: string;
      sks: number;
      semester: number;
      transkrip: IyaTidak;
   }>({
      endpoint: `${endpoint}/transkrip`,
      params: {
         id_riwayat_pendidikan: String(content.riwayat_pendidikan.id),
      },
      usePagination: false,
   });

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <DataTable
                  usePagination={false}
                  total={contentDetail.length ?? 0}
                  columns={columns}
                  data={contentDetail ?? []}
                  useTableFooter={true}
                  tableFooterNode={<TableFooter data={contentDetail ?? []} />}
               />
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
