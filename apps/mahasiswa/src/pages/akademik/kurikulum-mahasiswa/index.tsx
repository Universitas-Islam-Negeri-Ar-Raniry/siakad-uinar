import { DataTable } from "@/components/data-table";
import { DetailSection } from "@/components/section-panel";
import { Layers } from "lucide-react";
import { StatusLulusBadge } from "@/components/status-lulus-badge";
import { StatusMatakuliahKurikulumBadge } from "@/components/status-matakuliah-kurikulum-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { useGetQuery } from "@/hooks/use-get-query";
import { defineColumns } from "@/lib/define-columns";
import { Skeleton } from "boneyard-js/react";
import { endpoint, groupBySemester, type KurikulumMahasiswaRow } from "./utils";

const columns = (semester: string) =>
   defineColumns<KurikulumMahasiswaRow>()([
      {
         header: `Semester ${semester}`,
         meta: { className: "text-center bg-cyan-50" },
         columns: [
            {
               header: "no",
               meta: { className: "text-center" },
               cell: ({ row }) => row.index + 1,
            },
            {
               header: "mata kuliah di tempuh",
               meta: { className: "text-center" },
               columns: [
                  {
                     header: "kode mk",
                     accessorKey: "kode_mk_tempuh",
                     meta: { bodyRowClassName: "bg-cyan-50" },
                  },
                  {
                     header: "nama mk",
                     accessorKey: "nama_mk_tempuh",
                     meta: { bodyRowClassName: "bg-cyan-50" },
                  },
                  {
                     header: "sem.",
                     accessorKey: "sem_mk_tempuh",
                     meta: {
                        className: "text-center",
                        tooltip: "Semester Mata Kuliah",
                        bodyRowClassName: "bg-cyan-50",
                     },
                  },
                  {
                     header: "sks",
                     accessorKey: "sks_mk_tempuh",
                     meta: {
                        className: "text-center",
                        bodyRowClassName: "bg-cyan-50",
                     },
                  },
                  {
                     header: "grade",
                     accessorKey: "grade_mk_tempuh",
                     meta: {
                        className: "text-center",
                        bodyRowClassName: "bg-cyan-50",
                     },
                  },
                  {
                     header: "keterangan",
                     accessorKey: "keterangan",
                     meta: { bodyRowClassName: "bg-cyan-50" },
                  },
               ],
            },
            {
               header: "mata kuliah kurikulum",
               meta: { className: "text-center" },
               columns: [
                  {
                     header: "kode mk",
                     accessorKey: "kode_mk_kurikulum",
                  },
                  {
                     header: "nama mk",
                     accessorKey: "nama_mk_kurikulum",
                  },
                  {
                     header: "w/p",
                     meta: { className: "text-center", tooltip: "Wajib/Pilihan" },
                     cell: ({ row }) => <StatusMatakuliahKurikulumBadge status={row.original.status_mk_kurikulum} />,
                  },
                  {
                     header: "sks",
                     accessorKey: "sks_mk_kurikulum",
                     meta: { className: "text-center" },
                  },
                  {
                     header: "lulus",
                     meta: { className: "text-center" },
                     cell: ({ row }) => <StatusLulusBadge status={row.original.is_lulus} />,
                  },
               ],
            },
         ],
      },
   ]);

export default function Index() {
   const { results, isLoading } = useGetQuery<KurikulumMahasiswaRow>({
      endpoint,
      usePagination: false,
   });

   const semesters = groupBySemester(results);

   return (
      <Skeleton loading={isLoading} name="data_table">
         <Card>
            <CardHeader>
               <CardTitle>Kurikulum Mahasiswa</CardTitle>
               <CardDescription>
                  Menampilkan seluruh mata kuliah pada kurikulum Anda beserta mata kuliah yang sudah ditempuh, dikelompokkan per semester.
               </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
               {semesters.length > 0 ? (
                  <DetailSection
                     icon={Layers}
                     title="Struktur Kurikulum"
                     description={`${results.length} mata kuliah dalam ${semesters.length} semester.`}
                  >
                     {semesters.map(([semester, rows]) => (
                        <DataTable key={semester} usePagination={false} data={rows} total={rows.length} columns={columns(semester)} />
                     ))}
                  </DetailSection>
               ) : (
                  !isLoading && (
                     <Empty className="border border-dashed">
                        <EmptyHeader>
                           <EmptyTitle>Kurikulum belum tersedia</EmptyTitle>
                           <EmptyDescription>
                              Data kurikulum Anda belum diatur. Silakan hubungi bagian akademik program studi.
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
