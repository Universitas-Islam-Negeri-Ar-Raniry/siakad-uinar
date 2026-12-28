import { DataTable } from "@/components/data-table";
import { DetailSection } from "@/components/section-panel";
import { GraduationCap } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { SelectControl } from "@/components/forms/select-control";
import { TableCell, TableRow } from "@/components/ui/table";
import { useGetQuery } from "@/hooks/use-get-query";
import { defineColumns } from "@/lib/define-columns";
import { Skeleton } from "boneyard-js/react";
import { useState } from "react";
import { endpoint, formatBobot, hitungTotalSks, type NilaiMahasiswa, type NilaiMahasiswaDetail } from "./utils";

const columns = defineColumns<NilaiMahasiswaDetail>()([
   {
      header: "no",
      meta: {
         className: "text-center w-20",
      },
      cell: ({ row }) => row.index + 1,
   },
   {
      header: "kode mk",
      accessorKey: "kelas_kuliah.matakuliah.kode",
   },
   {
      header: "nama mk",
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
      header: "kelas",
      accessorKey: "kelas_kuliah.nama",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "komponen nilai",
      cell: ({ row }) => {
         const { komponen_nilai } = row.original;

         if (komponen_nilai.length === 0) {
            return "-";
         }

         return (
            <ul className="space-y-0.5 text-sm">
               {komponen_nilai.map((item, index) => (
                  <li key={`${item.komponen}-${index}`} className="flex justify-between gap-4">
                     <span>
                        {item.komponen} <span className="text-muted-foreground">({formatBobot(item.bobot)})</span>
                     </span>
                     <span className="font-medium tabular-nums">{item.nilai ?? "-"}</span>
                  </li>
               ))}
            </ul>
         );
      },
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
         className: "text-center font-semibold",
      },
   },
]);

export default function Index() {
   const [idPeriode, setIdPeriode] = useState<string>("");

   const { results, isLoading } = useGetQuery<NilaiMahasiswa>({
      endpoint,
      usePagination: false,
   });

   const selectedPeriode = idPeriode || (results.length > 0 ? String(results[0].id_periode) : "");
   const details = results.find((item) => String(item.id_periode) === selectedPeriode)?.krs_detail ?? [];

   return (
      <Skeleton loading={isLoading} name="data_table">
         <Card>
            <CardHeader>
               <CardTitle>Nilai Mahasiswa</CardTitle>
               <CardDescription>Menampilkan nilai mata kuliah beserta rincian komponen penilaian pada setiap periode.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               {results.length > 0 ? (
                  <>
                     <SelectControl
                        className="sm:w-64"
                        aria-label="Periode"
                        placeholder="Pilih periode"
                        value={selectedPeriode}
                        onChange={setIdPeriode}
                        options={results.map((item) => ({ value: String(item.id_periode), label: item.periode.nama }))}
                     />
                     <DetailSection
                        icon={GraduationCap}
                        title="Nilai Mata Kuliah"
                        description="Nilai akhir, grade, dan rincian komponen penilaian setiap mata kuliah."
                     >
                        <DataTable
                           showTotal={false}
                           data={details}
                           columns={columns}
                           usePagination={false}
                           useTableFooter={true}
                           tableFooterNode={
                              <TableRow>
                                 <TableCell className="h-8 p-2 text-center font-medium" colSpan={3}>
                                    Total SKS
                                 </TableCell>
                                 <TableCell className="h-8 p-2 text-center font-medium">{hitungTotalSks(details)}</TableCell>
                                 <TableCell className="h-8 p-2" colSpan={4} />
                              </TableRow>
                           }
                        />
                     </DetailSection>
                  </>
               ) : (
                  !isLoading && (
                     <Empty className="border border-dashed">
                        <EmptyHeader>
                           <EmptyTitle>Belum ada nilai</EmptyTitle>
                           <EmptyDescription>Nilai akan muncul setelah Anda mengambil mata kuliah melalui KRS.</EmptyDescription>
                        </EmptyHeader>
                     </Empty>
                  )
               )}
            </CardContent>
         </Card>
      </Skeleton>
   );
}
