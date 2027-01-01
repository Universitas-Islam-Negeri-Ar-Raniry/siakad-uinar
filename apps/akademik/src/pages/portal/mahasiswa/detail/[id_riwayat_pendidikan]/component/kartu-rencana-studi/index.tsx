import { FieldGroup, FieldSet } from "@/components/ui/field";
import { endpoint, type DetailProps } from "../../utils";
import { useState } from "react";
import { DataTable } from "@/components/data-table";
import type { Krs } from "@/lib/types/krs";
import { defineColumns } from "@/lib/define-columns";
import type { KrsDetail } from "@/lib/types/krs_detail";
import Select from "@/components/forms/select";
import { formatTanggalID, joinNullable, useSelectOptions } from "@/lib/utils";
import { TableCell, TableRow } from "@/components/ui/table";
import { useGetQuery } from "@/hooks/use-get-query";
import { Skeleton } from "boneyard-js/react";

const columns = defineColumns<KrsDetail>()([
   {
      header: "no",
      meta: {
         className: "text-center w-20",
      },
      cell: ({ row }) => {
         return row.index + 1;
      },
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
         const { original } = row;
         const { kelas_kuliah } = original;
         const { kelas_kuliah_jadwal } = kelas_kuliah;

         const hasJadwal = Array.isArray(kelas_kuliah_jadwal) && kelas_kuliah_jadwal.length > 0;

         if (hasJadwal) {
            const jadwal = kelas_kuliah_jadwal[0];
            return `${formatTanggalID(jadwal.tanggal)} -> ${joinNullable(String(jadwal.jam_mulai?.waktu), String(jadwal.jam_selesai?.waktu))}`;
         }
      },
   },
   {
      header: "pengajar",
      cell: ({ row }) => {
         const { original } = row;
         const { kelas_kuliah } = original;
         const { kelas_kuliah_dosen_pengajar } = kelas_kuliah;

         const hasPengajar = Array.isArray(kelas_kuliah_dosen_pengajar) && kelas_kuliah_dosen_pengajar.length > 0;

         if (hasPengajar) {
            const pengajar = kelas_kuliah_dosen_pengajar[0];
            return joinNullable(pengajar.nip_dosen_pengajar, pengajar.nama_dosen_pengajar);
         }
      },
   },
]);

export default function Index({ content }: { content: DetailProps }) {
   const [idPeriode, setIdPeriode] = useState<string>("");

   const { results, isLoading } = useGetQuery<Krs>({
      endpoint: `${endpoint}/kartu-rencana-studi`,
      params: {
         id_riwayat_pendidikan: String(content.riwayat_pendidikan.id),
      },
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
      <Skeleton loading={isLoading && !idPeriode} className="mt-4" name="data_table">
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
                  data={results.find((e) => String(e.id_periode) === (idPeriode || firstPeriode))?.krs_detail ?? []}
                  columns={columns}
                  usePagination={false}
                  useTableFooter={true}
                  tableFooterNode={
                     <>
                        <TableRow>
                           <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center" colSpan={4}>
                              Total SKS
                           </TableCell>
                           <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                              {results
                                 .find((e) => String(e.id_periode) === (idPeriode || firstPeriode))
                                 ?.krs_detail.reduce((total, item) => total + Number(item.kelas_kuliah.matakuliah.sks || 0), 0) ?? 0}
                           </TableCell>
                           <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center" colSpan={3} />
                        </TableRow>
                     </>
                  }
               />
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
