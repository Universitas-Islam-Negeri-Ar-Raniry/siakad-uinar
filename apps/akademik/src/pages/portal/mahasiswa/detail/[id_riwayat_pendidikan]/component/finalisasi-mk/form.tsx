import { withForm } from "@/hooks/form";
import { defaultValues, endpoint, type DetailProps, type FinalisasiMKForms } from "../../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { StatusMatakuliahKurikulumBadge } from "@/components/status-matakuliah-kurikulum-badge";
import { StatusLulusBadge } from "@/components/status-lulus-badge";
import { defineColumns } from "@/lib/define-columns";
import type { ColumnDef } from "@tanstack/react-table";
import { useEffect } from "react";
import { DataTable } from "@/components/data-table";
import { Skeleton } from "boneyard-js/react";

export const FormsFinalisasiMK = withForm({
   defaultValues,
   props: {
      content: {} as DetailProps,
   },
   render: function Render({ form, content }) {
      const { content: contentDetail, isLoading } = useGetQueryDetail<{
         krs_detail: FinalisasiMKForms[];
         matakuliah_konversi: FinalisasiMKForms[];
      }>({
         endpoint,
         id: "finalisasi-mk",
         params: {
            id_riwayat_pendidikan: String(content.riwayat_pendidikan.id),
            id_program_studi: String(content.riwayat_pendidikan.id_prodi),
            id_tahun_kurikulum: String(content.riwayat_pendidikan.id_tahun_kurikulum),
         },
      });

      const columns = (sumber: string): ColumnDef<FinalisasiMKForms>[] =>
         defineColumns<FinalisasiMKForms>()([
            {
               header: sumber,
               columns: [
                  {
                     header: "no",
                     meta: { className: "text-center" },
                     cell: ({ row }) => {
                        return row.index + 1;
                     },
                  },
                  {
                     header: "kode mk",
                     accessorKey: sumber === "krs" ? "kelas_kuliah.matakuliah.kode" : "matakuliah_kurikulum.matakuliah.kode",
                  },
                  {
                     header: "nama mk",
                     accessorKey: sumber === "krs" ? "kelas_kuliah.matakuliah.nama" : "matakuliah_kurikulum.matakuliah.nama",
                  },
                  {
                     header: "sks",
                     accessorKey: sumber === "krs" ? "kelas_kuliah.matakuliah.sks" : "matakuliah_kurikulum.matakuliah.sks",
                     meta: { className: "text-center" },
                  },
                  {
                     header: "sem",
                     meta: { className: "text-center", tooltip: "Semester Mata Kuliah" },
                     accessorKey: sumber === "krs" ? "kelas_kuliah.matakuliah.semester" : "matakuliah_kurikulum.semester",
                  },
                  {
                     header: "w/p",
                     meta: { className: "text-center" },
                     cell: ({ row }) => {
                        const { original } = row;
                        return (
                           <StatusMatakuliahKurikulumBadge
                              status={sumber === "krs" ? original.kelas_kuliah.matakuliah.status : original.matakuliah_kurikulum?.status}
                           />
                        );
                     },
                  },
                  {
                     header: "grade",
                     meta: { className: "text-center" },
                     accessorKey: "nilai_huruf",
                  },
                  {
                     header: "status",
                     meta: { className: "text-center" },
                     cell: ({ row }) => {
                        const { original } = row;
                        return <StatusLulusBadge status={sumber === "krs" ? original.is_lulus : "LULUS"} />;
                     },
                  },
                  {
                     header: "dipakai",
                     meta: { className: "text-center" },
                     cell: ({ row }) => {
                        return (
                           <form.AppField
                              name={
                                 sumber === "krs"
                                    ? `finalisasi_mk.krs_detail[${row.index}].transkrip`
                                    : `finalisasi_mk.matakuliah_konversi[${row.index}].transkrip`
                              }
                           >
                              {(field) => (
                                 <div className="flex items-center justify-center">
                                    <field.Checkbox
                                       groupClassName="gap-0 m-0"
                                       checked={field.state.value === "IYA"}
                                       onCheckedChange={(value) => field.handleChange(value ? "IYA" : "TIDAK")}
                                    />
                                 </div>
                              )}
                           </form.AppField>
                        );
                     },
                  },
               ],
            },
         ]);

      useEffect(() => {
         if (isLoading || !contentDetail) return;

         const { krs_detail, matakuliah_konversi } = contentDetail;

         form.reset({
            ...defaultValues,
            finalisasi_mk: { krs_detail, matakuliah_konversi },
         });
         return () => {};
      }, [contentDetail, form, isLoading]);

      return (
         <Skeleton loading={isLoading} name="data_table">
            <form.Field name="finalisasi_mk">
               {(field) => {
                  const values = field.state.value ?? { krs_detail: [], matakuliah_konversi: [] };

                  const { krs_detail, matakuliah_konversi } = values;

                  return (
                     <>
                        <DataTable
                           className="mt-4"
                           total={krs_detail.length}
                           data={krs_detail}
                           usePagination={false}
                           columns={columns("krs")}
                        />
                        <DataTable
                           className="mt-4"
                           total={matakuliah_konversi.length}
                           data={matakuliah_konversi}
                           usePagination={false}
                           columns={columns("nilai_pindahan")}
                        />
                     </>
                  );
               }}
            </form.Field>
         </Skeleton>
      );
   },
});
