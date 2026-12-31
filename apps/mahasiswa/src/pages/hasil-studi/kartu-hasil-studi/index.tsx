import { CetakPdfButton } from "@/components/cetak-pdf-button";
import { DataTable } from "@/components/data-table";
import { DetailSection } from "@/components/section-panel";
import { FileText } from "lucide-react";
import { StatusIyaTidakBadge } from "@/components/status-iya-tidak-badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { SelectControl } from "@/components/forms/select-control";
import { TableCell, TableRow } from "@/components/ui/table";
import { useGetQuery } from "@/hooks/use-get-query";
import { defineColumns } from "@/lib/define-columns";
import { Skeleton } from "boneyard-js/react";
import { useState } from "react";
import { endpoint, formatIp, hitungTotal, type KartuHasilStudi, type KartuHasilStudiDetail } from "./utils";

const columns = defineColumns<KartuHasilStudiDetail>()([
   {
      header: "no",
      meta: { className: "text-center w-20" },
      cell: ({ row }) => row.index + 1,
   },
   {
      header: "kode",
      accessorKey: "kelas_kuliah.matakuliah.kode",
   },
   {
      header: "nama mata kuliah",
      accessorKey: "kelas_kuliah.matakuliah.nama",
   },
   {
      header: "sks",
      accessorKey: "kelas_kuliah.matakuliah.sks",
      meta: { className: "text-center" },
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
            meta: { className: "text-center font-semibold" },
         },
      ],
   },
   {
      header: "transkrip",
      meta: { className: "text-center" },
      cell: ({ row }) => <StatusIyaTidakBadge status={row.original.transkrip} />,
   },
]);

function Ringkasan({ label, value }: { label: string; value: string }) {
   return (
      <div className="rounded-lg border p-3">
         <div className="text-muted-foreground text-xs">{label}</div>
         <div className="text-lg font-semibold tabular-nums">{value}</div>
      </div>
   );
}

export default function Index() {
   const [idPeriode, setIdPeriode] = useState<string>("");

   const { results, isLoading } = useGetQuery<KartuHasilStudi>({
      endpoint,
      usePagination: false,
   });

   const selectedPeriode = idPeriode || (results.length > 0 ? String(results[0].id_periode) : "");
   const khs = results.find((item) => String(item.id_periode) === selectedPeriode);
   const details = khs?.krs_detail ?? [];
   const total = hitungTotal(details);
   const statusSemester = khs?.status_semester;

   return (
      <Skeleton loading={isLoading} name="data_table">
         <Card>
            <CardHeader>
               <CardTitle>Kartu Hasil Studi</CardTitle>
               <CardDescription>Menampilkan hasil studi dan indeks prestasi Anda pada setiap periode.</CardDescription>
               <CardAction>
                  <CetakPdfButton dokumen="khs" label="Cetak" params={{ id_periode: selectedPeriode }} disabled={!khs} />
               </CardAction>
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
                     <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                        <Ringkasan label="Semester" value={statusSemester?.semester ? String(Number(statusSemester.semester)) : "-"} />
                        <Ringkasan label="IPS" value={formatIp(statusSemester?.ips)} />
                        <Ringkasan label="IPK" value={formatIp(statusSemester?.ipk)} />
                        <Ringkasan label="SKS Semester" value={statusSemester ? String(Number(statusSemester.sks_semester)) : "-"} />
                        <Ringkasan label="Total SKS" value={statusSemester ? String(Number(statusSemester.total_sks)) : "-"} />
                     </div>
                     <DetailSection
                        icon={FileText}
                        title="Rincian Nilai"
                        description={`${details.length} mata kuliah pada ${khs?.periode.nama ?? "periode terpilih"}.`}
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
                                    Total
                                 </TableCell>
                                 <TableCell className="h-8 p-2 text-center font-medium">{total.sks}</TableCell>
                                 <TableCell className="h-8 p-2" colSpan={2} />
                                 <TableCell className="h-8 p-2 text-center font-medium">{total.bobot}</TableCell>
                                 <TableCell className="h-8 p-2" colSpan={2} />
                              </TableRow>
                           }
                        />
                     </DetailSection>
                  </>
               ) : (
                  !isLoading && (
                     <Empty className="border border-dashed">
                        <EmptyHeader>
                           <EmptyTitle>Belum ada kartu hasil studi</EmptyTitle>
                           <EmptyDescription>
                              Kartu hasil studi akan muncul setelah Anda mengambil mata kuliah melalui KRS.
                           </EmptyDescription>
                        </EmptyHeader>
                     </Empty>
                  )
               )}
            </CardContent>
         </Card>
      </Skeleton>
   );
}
