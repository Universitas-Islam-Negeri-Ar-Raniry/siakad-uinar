import { DataTable } from "@/components/data-table";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import type { KrsDetail } from "@/lib/types/krs_detail";
import { Badge } from "@/components/ui/badge";
import { getAngkatan, joinNullable } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";

export default function Index({ id_kelas_kuliah, endpoint }: { id_kelas_kuliah: string; endpoint: string }) {
   const { content, isLoading } = useGetQueryDetail<KrsDetail[]>({
      endpoint,
      params: {
         id_kelas_kuliah: String(id_kelas_kuliah),
      },
   });

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <DataTable
                  usePagination={false}
                  data={content ?? []}
                  total={content.length ?? 0}
                  columns={defineColumns<KrsDetail>()([
                     {
                        header: "no",
                        meta: {
                           className: "text-center",
                        },
                        cell: ({ row }) => {
                           return row.index + 1;
                        },
                     },
                     {
                        header: "nim",
                        accessorKey: "krs.riwayat_pendidikan.nim",
                     },
                     {
                        header: "nama mahasiswa",
                        accessorKey: "krs.riwayat_pendidikan.mahasiswa.nama_mahasiswa",
                     },
                     {
                        header: "program studi",
                        cell: ({ row }) => {
                           const { original } = row;
                           return joinNullable(
                              original.krs.riwayat_pendidikan.program_studi.tingkat_pend.jenjang,
                              original.krs.riwayat_pendidikan.program_studi.nama,
                           );
                        },
                     },
                     {
                        header: "angkatan",
                        cell: ({ row }) => {
                           const { original } = row;
                           return getAngkatan(original.krs.riwayat_pendidikan.id_periode_masuk);
                        },
                        meta: {
                           className: "text-center",
                        },
                     },
                     {
                        header: "status krs",
                        meta: {
                           className: "text-center",
                        },
                        cell: ({ row }) => {
                           const { original } = row;
                           const status = original.krs.status;
                           const variant = status === "DISETUJUI" ? "default" : status === "PENGAJUAN" ? "outline" : "secondary";
                           return (
                              <Badge variant={variant as "default" | "outline" | "secondary"}>
                                 {status === "DRAFT" ? "Draft" : status === "PENGAJUAN" ? "Pengajuan" : "Disetujui"}
                              </Badge>
                           );
                        },
                     },
                     {
                        header: "presensi",
                        meta: {
                           className: "text-center",
                        },
                        cell: ({ row }) => {
                           const { original } = row;
                           const jadwalCount =
                              (original.kelas_kuliah as unknown as { _count: { kelas_kuliah_jadwal: number } })._count
                                 ?.kelas_kuliah_jadwal ?? 0;
                           return `${0}/${jadwalCount}`;
                        },
                     },
                     {
                        header: "hadir",
                        meta: {
                           className: "text-center",
                        },
                     },
                  ])}
               />
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
