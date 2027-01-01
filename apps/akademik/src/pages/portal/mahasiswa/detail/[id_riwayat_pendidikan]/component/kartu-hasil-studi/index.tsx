import { FieldGroup, FieldSet } from "@/components/ui/field";
import { endpoint, type DetailProps } from "../../utils";
import Select from "@/components/forms/select";
import { useState } from "react";
import { defineColumns } from "@/lib/define-columns";
import type { Krs } from "@/lib/types/krs";
import { useSelectOptions } from "@/lib/utils";
import { useGetQuery } from "@/hooks/use-get-query";
import { DataTable } from "@/components/data-table";
import TableFooter from "./table-footer";
import { StatusIyaTidakBadge } from "@/components/status-iya-tidak-badge";
import { Skeleton } from "boneyard-js/react";

const columns = defineColumns()([
   {
      header: "no",
      cell: ({ row }) => {
         return row.index + 1;
      },
      meta: {
         className: "text-center",
      },
   },
   {
      header: "kode",
      accessorKey: "kelas_kuliah.matakuliah.kode",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "nama mata kuliah",
      accessorKey: "kelas_kuliah.matakuliah.nama",
   },
   {
      header: "sks",
      accessorKey: "kelas_kuliah.matakuliah.sks",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "nilai",
      meta: { className: "text-center" },
      columns: [
         {
            header: "angka",
            accessorKey: "nilai_angka",
            meta: { className: "text-center" },
         },
         {
            header: "indeks",
            accessorKey: "nilai_indeks",
            meta: { className: "text-center" },
         },
         {
            header: "bobot",
            accessorKey: "nilai_bobot",
            meta: { className: "text-center" },
         },
         {
            header: "grade",
            accessorKey: "nilai_huruf",
            meta: { className: "text-center" },
         },
      ],
   },
   {
      header: "transkrip",
      accessorKey: "transkrip",
      meta: {
         className: "text-center",
      },
      cell: ({ getValue }) => {
         const value = String(getValue());

         return <StatusIyaTidakBadge status={value} />;
      },
   },
]);

export default function Index({ content }: { content: DetailProps }) {
   const [idPeriode, setIdPeriode] = useState<string>("");

   const { results, isLoading: isLoadingDetail } = useGetQuery<Krs>({
      endpoint: `${endpoint}/kartu-hasil-studi`,
      params: { id_riwayat_pendidikan: String(content.riwayat_pendidikan?.id) },
   });

   const optionsPeriode: { value: string; label: string }[] = useSelectOptions(
      results?.map((item) => ({
         value: String(item.id_periode),
         label: item.periode.nama,
      })),
      "value",
      "label",
   );

   const firstPeriode = results?.length > 0 ? String(results[0].id_periode) : "";

   return (
      <Skeleton loading={isLoadingDetail} className="mt-4" name="data_table">
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <div className="row">
                  <div className="col-12 md:max-w-60">
                     <Select
                        placeholder="Periode"
                        options={optionsPeriode}
                        value={idPeriode || firstPeriode}
                        onChange={(value) => setIdPeriode(value)}
                     />
                  </div>
               </div>
               <DataTable
                  showTotal={false}
                  columns={columns}
                  data={results.find((e) => String(e.id_periode) === (idPeriode || firstPeriode))?.krs_detail ?? []}
                  useTableFooter={true}
                  tableFooterNode={
                     <TableFooter data={results.find((e) => String(e.id_periode) === (idPeriode || firstPeriode))?.krs_detail ?? []} />
                  }
                  usePagination={false}
               />
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
