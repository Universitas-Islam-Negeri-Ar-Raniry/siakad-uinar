import { CetakPdfButton } from "@/components/cetak-pdf-button";
import { DataTable } from "@/components/data-table";
import { DetailSection } from "@/components/section-panel";
import { BookOpen } from "lucide-react";
import { StatusKrsBadge } from "@/components/status-krs-badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { SelectControl } from "@/components/forms/select-control";
import { TableCell, TableRow } from "@/components/ui/table";
import { useGetQuery } from "@/hooks/use-get-query";
import { defineColumns } from "@/lib/define-columns";
import { formatTanggalID, joinNullable } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { useState } from "react";
import { endpoint, hitungTotalSks, type RiwayatKrs, type RiwayatKrsDetail } from "./utils";

const columns = defineColumns<RiwayatKrsDetail>()([
   {
      header: "no",
      meta: {
         className: "text-center w-20",
      },
      cell: ({ row }) => row.index + 1,
   },
   {
      header: "kode",
      accessorKey: "kelas_kuliah.matakuliah.kode",
   },
   {
      header: "mata kuliah",
      accessorKey: "kelas_kuliah.matakuliah.nama",
   },
   {
      header: "kelas",
      accessorKey: "kelas_kuliah.nama",
   },
   {
      header: "sks",
      accessorKey: "kelas_kuliah.matakuliah.sks",
      meta: {
         className: "text-center",
      },
   },
   {
      header: "jadwal",
      cell: ({ row }) => {
         const jadwal = row.original.kelas_kuliah.kelas_kuliah_jadwal[0];

         if (!jadwal?.tanggal) {
            return "-";
         }

         return `${formatTanggalID(jadwal.tanggal)}, ${jadwal.jam_mulai.waktu} - ${jadwal.jam_selesai.waktu}`;
      },
   },
   {
      header: "pengajar",
      cell: ({ row }) => {
         const pengajar = row.original.kelas_kuliah.kelas_kuliah_dosen_pengajar[0];

         if (!pengajar) {
            return "-";
         }

         return joinNullable(pengajar.nip_dosen_pengajar, pengajar.nama_dosen_pengajar);
      },
   },
]);

export default function Index() {
   const [idPeriode, setIdPeriode] = useState<string>("");

   const { results, isLoading } = useGetQuery<RiwayatKrs>({
      endpoint,
      usePagination: false,
   });

   const selectedPeriode = idPeriode || (results.length > 0 ? String(results[0].id_periode) : "");
   const krs = results.find((item) => String(item.id_periode) === selectedPeriode);
   const details = krs?.krs_detail ?? [];

   return (
      <Skeleton loading={isLoading} name="data_table">
         <Card>
            <CardHeader>
               <CardTitle>Riwayat KRS</CardTitle>
               <CardDescription>Menampilkan kartu rencana studi yang pernah Anda isi pada setiap periode.</CardDescription>
               <CardAction>
                  <CetakPdfButton
                     dokumen="krs"
                     label="Cetak"
                     params={{ id_periode: selectedPeriode }}
                     disabled={!krs?.status || krs.status === "DRAFT"}
                  />
               </CardAction>
            </CardHeader>
            <CardContent className="space-y-4">
               {results.length > 0 ? (
                  <>
                     <div className="flex flex-wrap items-center gap-3">
                        <SelectControl
                           className="sm:w-64"
                           aria-label="Periode"
                           placeholder="Pilih periode"
                           value={selectedPeriode}
                           onChange={setIdPeriode}
                           options={results.map((item) => ({ value: String(item.id_periode), label: item.periode.nama }))}
                        />
                        <StatusKrsBadge status={krs?.status} />
                     </div>
                     <DetailSection
                        icon={BookOpen}
                        title="Mata Kuliah Diambil"
                        description={`${details.length} kelas pada KRS ${krs?.periode.nama ?? "periode terpilih"}.`}
                     >
                        <DataTable
                           showTotal={false}
                           data={details}
                           columns={columns}
                           usePagination={false}
                           useTableFooter={true}
                           tableFooterNode={
                              <TableRow>
                                 <TableCell className="h-8 p-2 text-center font-medium" colSpan={4}>
                                    Total SKS
                                 </TableCell>
                                 <TableCell className="h-8 p-2 text-center font-medium">{hitungTotalSks(details)}</TableCell>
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
                           <EmptyTitle>Belum ada riwayat KRS</EmptyTitle>
                           <EmptyDescription>Anda belum pernah mengisi kartu rencana studi.</EmptyDescription>
                        </EmptyHeader>
                     </Empty>
                  )
               )}
            </CardContent>
         </Card>
      </Skeleton>
   );
}
