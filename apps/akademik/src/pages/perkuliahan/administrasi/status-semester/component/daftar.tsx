import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { DetailResponse } from "../utils";
import React from "react";
import { formatNumber, joinNullable } from "@/lib/utils";

const totalFields = [
   "total_belum_status",
   "total_aktif",
   "total_non_aktif",
   "total_cuti",
   "total_double_degree",
   "total_kampus_merdeka",
   "total_krs_belum_diajukan",
   "total_krs_belum_disetujui",
   "total_sedang_skripsi",
   "total_dropout",
   "total_keluar",
   "total_lulus",
] as const;

export default function Daftar({ content }: { content: DetailResponse }) {
   return (
      <Table className="w-full border-collapse [&_th]:border [&_td]:border mt-4">
         <TableHeader>
            <TableRow className="h-8 font-medium text-gray-500 tracking-wider bg-muted/30 uppercase">
               <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center w-90" rowSpan={2}>
                  Program Studi
               </TableHead>
               <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center" colSpan={6}>
                  Status Semester
               </TableHead>
               <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center" colSpan={3}>
                  Status KRS
               </TableHead>
               <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center" colSpan={3}>
                  Status Kelulusan
               </TableHead>
            </TableRow>
            <TableRow className="h-8 font-medium text-gray-500 tracking-wider bg-muted/30 uppercase">
               <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Belum Ada</TableHead>
               <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Aktif</TableHead>
               <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Non Aktif</TableHead>
               <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Cuti</TableHead>
               <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Double Degree</TableHead>
               <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Kampus Merdeka</TableHead>
               <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Belum Diajukan</TableHead>
               <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Belum Disetujui</TableHead>
               <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Sedang Skripsi</TableHead>
               <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">DO</TableHead>
               <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Keluar</TableHead>
               <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Lulus</TableHead>
            </TableRow>
         </TableHeader>
         <TableBody>
            <TableRow>
               <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words bg-muted/30">Universitas</TableCell>
               {totalFields.map((field) => (
                  <TableCell key={field} className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center bg-muted/30">
                     {formatNumber(
                        (content?.daftar?.fakultas ?? []).reduce(
                           (sum, item) =>
                              sum +
                              item.program_studi.reduce(
                                 (s, prodi) => s + Number(content?.daftar?.content?.[`${item.id}-${prodi.id}`]?.[field] || 0),
                                 0,
                              ),
                           0,
                        ),
                     )}
                  </TableCell>
               ))}
            </TableRow>
            {content?.daftar?.fakultas?.map((item) => {
               return (
                  <React.Fragment key={item.id}>
                     <TableRow>
                        <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words pl-4 bg-muted">{item.nama}</TableCell>
                        {totalFields.map((field) => (
                           <TableCell key={field} className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center bg-muted">
                              {formatNumber(
                                 item.program_studi.reduce(
                                    (sum, prodi) => sum + Number(content?.daftar?.content?.[`${item.id}-${prodi.id}`]?.[field] || 0),
                                    0,
                                 ),
                              )}
                           </TableCell>
                        ))}
                     </TableRow>
                     {item.program_studi.map((prodi) => {
                        const data = content?.daftar?.content?.[`${item.id}-${prodi.id}`];

                        return (
                           <TableRow key={`${item.id}-${prodi.id}`}>
                              <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words pl-8">
                                 {joinNullable(prodi.tingkat_pend.jenjang, prodi.nama)}
                              </TableCell>
                              <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                 {formatNumber(data?.total_belum_status ?? 0)}
                              </TableCell>
                              <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                 {formatNumber(data?.total_aktif ?? 0)}
                              </TableCell>
                              <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                 {formatNumber(data?.total_non_aktif ?? 0)}
                              </TableCell>
                              <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                 {formatNumber(data?.total_cuti ?? 0)}
                              </TableCell>
                              <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                 {formatNumber(data?.total_double_degree ?? 0)}
                              </TableCell>
                              <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                 {formatNumber(data?.total_kampus_merdeka ?? 0)}
                              </TableCell>
                              <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                 {formatNumber(data?.total_krs_belum_diajukan ?? 0)}
                              </TableCell>
                              <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                 {formatNumber(data?.total_krs_belum_disetujui ?? 0)}
                              </TableCell>
                              <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                 {formatNumber(data?.total_sedang_skripsi ?? 0)}
                              </TableCell>
                              <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                 {formatNumber(data?.total_dropout ?? 0)}
                              </TableCell>
                              <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                 {formatNumber(data?.total_keluar ?? 0)}
                              </TableCell>
                              <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                 {formatNumber(data?.total_lulus ?? 0)}
                              </TableCell>
                           </TableRow>
                        );
                     })}
                  </React.Fragment>
               );
            })}
         </TableBody>
      </Table>
   );
}

/* import { FieldGroup, FieldSet } from "@/components/ui/field";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { DetailResponse } from "../utils";
import groupBy from "lodash/groupBy";
import React from "react";
import { formatNumber, joinNullable } from "@/lib/utils";

const totalFields = [
   "total_belum_status",
   "total_aktif",
   "total_non_aktif",
   "total_cuti",
   "total_double_degree",
   "total_kampus_merdeka",
   "total_krs_belum_diajukan",
   "total_krs_belum_disetujui",
   "total_sedang_skripsi",
   "total_dropout",
   "total_keluar",
   "total_lulus",
] as const;

export default function Daftar({ content }: { content: DetailResponse }) {
   const programStudi = groupBy(
      content?.daftar?.flatMap((fakultas) => fakultas.prodi),
      "id_fakultas",
   );
   const semuaProdi = content?.daftar?.flatMap((fakultas) => fakultas.prodi) ?? [];

   return (
      <FieldSet className="mt-4">
         <FieldGroup className="gap-3">
            <Table className="w-full border-collapse [&_th]:border [&_td]:border">
               <TableHeader>
                  <TableRow className="h-8 font-medium text-gray-500 tracking-wider bg-muted/30 uppercase">
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center" rowSpan={2}>
                        Program Studi
                     </TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center" colSpan={6}>
                        Status Semester
                     </TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center" colSpan={3}>
                        Status KRS
                     </TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center" colSpan={3}>
                        Status Kelulusan
                     </TableHead>
                  </TableRow>
                  <TableRow className="h-8 font-medium text-gray-500 tracking-wider bg-muted/30 uppercase">
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Belum Ada</TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Aktif</TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Non Aktif</TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Cuti</TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Double Degree</TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Kampus Merdeka</TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Belum Diajukan</TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Belum Disetujui</TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Sedang Skripsi</TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">DO</TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Keluar</TableHead>
                     <TableHead className="whitespace-normal wrap-break-words align-middle h-8 text-center">Lulus</TableHead>
                  </TableRow>
               </TableHeader>
               <TableBody>
                  <TableRow>
                     <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words">Universitas</TableCell>
                     {totalFields.map((field) => (
                        <TableCell key={field} className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                           {formatNumber(semuaProdi.reduce((sum, p) => sum + Number(p[field] || 0), 0).toString())}
                        </TableCell>
                     ))}
                  </TableRow>
                  {content?.daftar?.map((item) => {
                     return (
                        <React.Fragment key={item.id_fakultas}>
                           <TableRow>
                              <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words pl-6">
                                 {item.nama_fakultas}
                              </TableCell>
                              {totalFields.map((field) => (
                                 <TableCell key={field} className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                    {formatNumber(
                                       (programStudi[item.id_fakultas] ?? []).reduce((sum, p) => sum + Number(p[field] || 0), 0).toString(),
                                    )}
                                 </TableCell>
                              ))}
                           </TableRow>
                           {programStudi[item.id_fakultas]?.map((prodi) => (
                              <TableRow key={`${prodi.id_fakultas}-${prodi.id_prodi}`}>
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words pl-12">
                                    {joinNullable(prodi.jenjang_prodi, prodi.nama_prodi)}
                                 </TableCell>
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                    {formatNumber(prodi.total_belum_status)}
                                 </TableCell>
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                    {formatNumber(prodi.total_aktif)}
                                 </TableCell>
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                    {formatNumber(prodi.total_non_aktif)}
                                 </TableCell>
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                    {formatNumber(prodi.total_cuti)}
                                 </TableCell>
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                    {formatNumber(prodi.total_double_degree)}
                                 </TableCell>
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                    {formatNumber(prodi.total_kampus_merdeka)}
                                 </TableCell>
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                    {formatNumber(prodi.total_krs_belum_diajukan)}
                                 </TableCell>
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                    {formatNumber(prodi.total_krs_belum_disetujui)}
                                 </TableCell>
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                    {formatNumber(prodi.total_sedang_skripsi)}
                                 </TableCell>
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                    {formatNumber(prodi.total_dropout)}
                                 </TableCell>
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                    {formatNumber(prodi.total_keluar)}
                                 </TableCell>
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                    {formatNumber(prodi.total_lulus)}
                                 </TableCell>
                              </TableRow>
                           ))}
                        </React.Fragment>
                     );
                  })}
               </TableBody>
            </Table>
         </FieldGroup>
      </FieldSet>
   );
}
 */
