import { FieldGroup, FieldSet } from "@/components/ui/field";
import { endpoint, type DetailProps } from "../../utils";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { useSelectOptions } from "@/lib/utils";
import type { Krs } from "@/lib/types/krs";
import Select from "@/components/forms/select";
import { useState, useMemo } from "react";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import type { KrsDetail } from "@/lib/types/krs_detail";
import type { RencanaEvaluasi } from "@/lib/types/rencana_evaluasi";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Skeleton } from "boneyard-js/react";

const columns = (rencana_evaluasi: RencanaEvaluasi[] = []) =>
   defineColumns<KrsDetail>()([
      {
         header: "no",
         cell: ({ row }) => row.index + 1,
         meta: {
            className: "text-center",
         },
      },
      {
         header: "kode mk",
         accessorFn: (row) => row.kelas_kuliah.matakuliah.kode,
      },
      {
         header: "nama mk",
         accessorFn: (row) => row.kelas_kuliah.matakuliah.nama,
      },
      {
         header: "sks",
         accessorFn: (row) => row.kelas_kuliah.matakuliah.sks,
         meta: {
            className: "text-center",
         },
      },
      {
         header: "kelas",
         accessorFn: (row) => row.kelas_kuliah.nama,
         meta: {
            className: "text-center",
         },
      },
      {
         header: "nilai komponen",
         meta: {
            className: "text-center",
         },
         columns: [
            {
               header: "komponen",
               meta: {
                  className: "text-center p-0 m-0",
               },
               cell: ({ row }) => {
                  const { original } = row;

                  const nilaiDetail = Array.isArray(original.nilai_detail) ? original.nilai_detail : [];

                  if (nilaiDetail.length) {
                     return (
                        <Table className="w-full border-collapse [&_th]:border-b [&_td]:border-b [&_td]:border-l-0 [&_td]:border-r-0 [&_tr:last-child_td]:border-b-0">
                           <TableBody>
                              {nilaiDetail.map((item) => {
                                 const rencanaEvaluasi = rencana_evaluasi?.find((e) => e.id === item.id_rencana_evaluasi);

                                 return (
                                    <TableRow key={`${item.id_krs_detail}-${item.id_rencana_evaluasi}-${item.id_unsur_nilai}`}>
                                       <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-left">
                                          {rencanaEvaluasi?.unsur_nilai?.nama ?? "-"}
                                       </TableCell>
                                    </TableRow>
                                 );
                              })}
                           </TableBody>
                        </Table>
                     );
                  }
               },
            },
            {
               header: "( % )",
               meta: {
                  className: "text-center p-0 m-0",
               },
               cell: ({ row }) => {
                  const { original } = row;

                  const nilaiDetail = Array.isArray(original.nilai_detail) ? original.nilai_detail : [];

                  if (nilaiDetail.length) {
                     return (
                        <Table className="w-full border-collapse [&_th]:border-b [&_td]:border-b [&_td]:border-l-0 [&_td]:border-r-0 [&_tr:last-child_td]:border-b-0">
                           <TableBody>
                              {nilaiDetail.map((item) => {
                                 const rencanaEvaluasi = rencana_evaluasi?.find((e) => e.id === item.id_rencana_evaluasi);

                                 return (
                                    <TableRow key={`${item.id_krs_detail}-${item.id_rencana_evaluasi}-${item.id_unsur_nilai}`}>
                                       <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                          {rencanaEvaluasi?.bobot ?? 0}
                                       </TableCell>
                                    </TableRow>
                                 );
                              })}
                           </TableBody>
                        </Table>
                     );
                  }
               },
            },
            {
               header: "nilai",
               meta: {
                  className: "text-center p-0 m-0",
               },
               cell: ({ row }) => {
                  const { original } = row;

                  const nilaiDetail = Array.isArray(original.nilai_detail) ? original.nilai_detail : [];

                  if (nilaiDetail.length) {
                     return (
                        <Table className="w-full border-collapse [&_th]:border-b [&_td]:border-b [&_td]:border-l-0 [&_td]:border-r-0 [&_tr:last-child_td]:border-b-0">
                           <TableBody>
                              {nilaiDetail.map((item) => {
                                 return (
                                    <TableRow key={`${item.id_krs_detail}-${item.id_rencana_evaluasi}-${item.id_unsur_nilai}`}>
                                       <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                          {item?.nilai ?? 0}
                                       </TableCell>
                                    </TableRow>
                                 );
                              })}
                           </TableBody>
                        </Table>
                     );
                  }
               },
            },
         ],
      },
      {
         header: "hasil",
         accessorKey: "nilai_angka",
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
   ]);

export default function Index({ content }: { content: DetailProps }) {
   const [idPeriode, setIdPeriode] = useState<string>("");

   const { content: contentDetail, isLoading } = useGetQueryDetail<{
      krs: Krs[];
      rencana_evaluasi: RencanaEvaluasi[];
   }>({
      endpoint: `${endpoint}/nilai-kuliah`,
      params: {
         id_riwayat_pendidikan: String(content.riwayat_pendidikan.id),
         id_program_studi: String(content.riwayat_pendidikan.id_prodi),
      },
   });

   const optionsPeriode: { value: string; label: string }[] = useSelectOptions(
      contentDetail?.krs?.map((item) => ({
         value: String(item.id_periode),
         label: item.periode?.nama ?? "",
      })),
      "value",
      "label",
   );

   const firstPeriode = contentDetail?.krs?.[0]?.id_periode ? String(contentDetail.krs[0].id_periode) : "";

   const columnsMemo = useMemo(
      () => columns(contentDetail?.rencana_evaluasi ?? []),
      [contentDetail?.rencana_evaluasi],
   );

   const dataKrsDetail = useMemo(
      () => contentDetail?.krs?.find((e) => String(e.id_periode) === (idPeriode || firstPeriode))?.krs_detail ?? [],
      [contentDetail?.krs, idPeriode, firstPeriode],
   );

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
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
                  usePagination={false}
                  columns={columnsMemo}
                  data={dataKrsDetail}
               />
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
