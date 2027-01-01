import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { defineColumns } from "@/lib/define-columns";
import { endpoint } from "../../utils";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { useGetQuery } from "@/hooks/use-get-query";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useState } from "react";
import Select from "@/components/forms/select";
import { useSelectOptions } from "@/lib/utils";
import type { StatusSemester } from "@/lib/types/status_semester";
import type { KrsDetail } from "@/lib/types/krs_detail";
import { StatusIyaTidakBadge } from "@/components/status-iya-tidak-badge";
import { Skeleton } from "boneyard-js/react";
import { segarkanKrs } from "../pengisian-kartu-rencana-studi/krs-tersimpan";

export default function Index({ id_riwayat_pendidikan }: { id_riwayat_pendidikan: string }) {
   const [id_semester, setId_semester] = useState<string | null>(null);

   const { results: daftarStatusSemester, isLoading: isLoadingStatusSemester } = useGetQuery<StatusSemester>({
      endpoint: `${endpoint}/sunting-krs/status-semester`,
      usePagination: false,
      params: {
         id_riwayat_pendidikan,
      },
   });

   const { results, isLoading } = useGetQuery<KrsDetail>({
      endpoint: `${endpoint}/sunting-krs`,
      usePagination: false,
      params: !isLoadingStatusSemester
         ? {
              id_riwayat_pendidikan,
              id_semester: String(id_semester || daftarStatusSemester?.[0]?.id_semester || ""),
           }
         : {},
      enabled: Boolean(!isLoadingStatusSemester),
   });

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/sunting-krs`,
      onSuccessCallback: (res) => {
         if (res.success) {
            segarkanKrs();
         }
      },
   });

   const optionsStatusSemester = useSelectOptions(daftarStatusSemester, "id_semester", "periode.nama");

   // null = belum dipilih, jatuh ke periode pertama sebagai default
   const selectedIDSemester = id_semester ?? daftarStatusSemester?.[0]?.id_semester ?? "";

   return (
      <Skeleton loading={isLoadingStatusSemester || isLoading} className="mt-4" name="data_table">
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <div className="row">
                  <Select
                     col="4"
                     label="Periode"
                     options={optionsStatusSemester}
                     value={String(selectedIDSemester)}
                     onChange={(value) => setId_semester(value)}
                  />
               </div>
               <DataTable
                  usePagination={false}
                  data={results ?? []}
                  total={results.length ?? 0}
                  columns={columns((id: string) => handleDelete.mutate(id))}
               />
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<KrsDetail>()([
      {
         header: "aksi",
         cell: ({ row }) => {
            const { original } = row;

            const id = String(original.id);

            return (
               <DataTableAction
                  id={id}
                  useDetail={false}
                  onDelete={onDelete}
                  useEdit={false}
                  useDelete={original?.kelas_kuliah?.kunci_nilai === "TIDAK"}
               />
            );
         },
         meta: {
            className: "text-center w-20",
         },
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
         header: "kelas",
         accessorKey: "kelas_kuliah.nama",
         meta: { className: "text-center" },
      },
      {
         header: "sks",
         meta: { className: "text-center" },
         accessorKey: "kelas_kuliah.matakuliah.sks",
      },
      {
         header: "nilai numerik",
         meta: { className: "text-center" },
         accessorKey: "nilai_angka",
      },
      {
         header: "nilai huruf",
         meta: { className: "text-center" },
         accessorKey: "nilai_huruf",
      },
      {
         header: "nilai mutu",
         meta: { className: "text-center" },
         accessorKey: "nilai_indeks",
      },
      {
         header: "kunci nilai",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return <StatusIyaTidakBadge status={original.kelas_kuliah.kunci_nilai} />;
         },
      },
      {
         header: "lulus",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { original } = row;
            return <StatusIyaTidakBadge status={original.is_lulus} />;
         },
      },
   ]);
