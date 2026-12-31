import { CetakPdfButton } from "@/components/cetak-pdf-button";
import { DataTable } from "@/components/data-table";
import { DetailSection } from "@/components/section-panel";
import { ScrollText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { TableCell, TableRow } from "@/components/ui/table";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import { Skeleton } from "boneyard-js/react";
import { endpoint, type MatakuliahTranskrip, type Transkrip } from "./utils";

const columns = defineColumns<MatakuliahTranskrip>()([
   {
      header: "no",
      meta: { className: "text-center w-20" },
      cell: ({ row }) => row.index + 1,
   },
   {
      header: "kode",
      accessorKey: "kode",
   },
   {
      header: "nama mata kuliah",
      cell: ({ row }) => {
         const { nama, keterangan } = row.original;

         return (
            <div className="flex flex-wrap items-center gap-2">
               <span>{nama}</span>
               {keterangan === "Pindahan" && <Badge variant="outline">pindahan</Badge>}
            </div>
         );
      },
   },
   {
      header: "smt",
      accessorKey: "semester",
      meta: { className: "text-center", tooltip: "Semester" },
   },
   {
      header: "sks",
      accessorKey: "sks",
      meta: { className: "text-center" },
   },
   {
      header: "grade",
      accessorKey: "nilai_huruf",
      meta: { className: "text-center font-semibold" },
   },
   {
      header: "nilai mutu",
      accessorKey: "nilai_indeks",
      meta: { className: "text-center" },
   },
   {
      header: "bobot",
      accessorKey: "nilai_bobot",
      meta: { className: "text-center" },
   },
]);

export default function Index() {
   const { content, isLoading } = useGetQueryDetail<Transkrip>({ endpoint, forceEnable: true });

   const matakuliah = content.matakuliah ?? [];
   const ringkasan = content.ringkasan;

   return (
      <Skeleton loading={isLoading} name="data_table">
         <Card>
            <CardHeader>
               <CardTitle>Transkrip</CardTitle>
               <CardDescription>
                  Mata kuliah yang diulang tampil sekali dengan nilai terbaik. Mata kuliah yang belum dinilai tidak dihitung dalam IPK.
               </CardDescription>
               <CardAction>
                  <CetakPdfButton dokumen="transkrip" label="Cetak" disabled={matakuliah.length === 0} />
               </CardAction>
            </CardHeader>
            <CardContent>
               {matakuliah.length > 0 ? (
                  <DetailSection
                     icon={ScrollText}
                     title="Mata Kuliah Transkrip"
                     description={`${matakuliah.length} mata kuliah · ${ringkasan?.sks_lulus ?? 0} SKS lulus.`}
                  >
                     <DataTable
                        showTotal={false}
                        data={matakuliah}
                        columns={columns}
                        usePagination={false}
                        useTableFooter={true}
                        tableFooterNode={
                           <>
                              <TableRow>
                                 <TableCell className="h-8 p-2 text-center font-medium" colSpan={4}>
                                    Total
                                 </TableCell>
                                 <TableCell className="h-8 p-2 text-center font-medium">{ringkasan?.total_sks ?? 0}</TableCell>
                                 <TableCell className="h-8 p-2" colSpan={2} />
                                 <TableCell className="h-8 p-2 text-center font-medium">
                                    {(ringkasan?.total_bobot ?? 0).toFixed(2)}
                                 </TableCell>
                              </TableRow>
                              <TableRow>
                                 <TableCell className="h-8 p-2 text-center font-medium" colSpan={7}>
                                    Indeks Prestasi Kumulatif
                                 </TableCell>
                                 <TableCell className="h-8 p-2 text-center font-semibold">{(ringkasan?.ipk ?? 0).toFixed(2)}</TableCell>
                              </TableRow>
                           </>
                        }
                     />
                  </DetailSection>
               ) : (
                  !isLoading && (
                     <Empty className="border border-dashed">
                        <EmptyHeader>
                           <EmptyTitle>Transkrip belum tersedia</EmptyTitle>
                           <EmptyDescription>Belum ada mata kuliah yang tercatat pada transkrip Anda.</EmptyDescription>
                        </EmptyHeader>
                     </Empty>
                  )
               )}
            </CardContent>
         </Card>
      </Skeleton>
   );
}
