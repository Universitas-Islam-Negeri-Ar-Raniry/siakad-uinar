import { FieldGroup, FieldSet } from "@/components/ui/field";
import { withForm } from "@/hooks/form";
import { detailDefaultValues, getSkalaNilai, isNilaiLulus, type DetailFormValues } from "../../../../utils";
import type { KelasKuliah } from "@/lib/types/kelas_kuliah";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { mapKrsDetailToFormValues, type KrsDetail, type KrsDetailFormValues } from "@/lib/types/krs_detail";
import type { RencanaEvaluasi } from "@/lib/types/rencana_evaluasi";
import type { SkalaNilaiKurikulum } from "@/lib/types/skala_nilai_kurikulum";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import type { Row } from "@tanstack/react-table";
import { useEffect } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import { Skeleton } from "boneyard-js/react";

interface NilaiDetailEntry {
   id_krs_detail: string;
   id_rencana_evaluasi: string;
   id_unsur_nilai: string;
   bobot: number;
   nilai: string;
}

export const NilaiPerkuliahanForms = withForm({
   defaultValues: detailDefaultValues("nilai-perkuliahan") as DetailFormValues,
   props: {
      id: "" as string,
      endpoint: "" as string,
      contentOverview: {} as KelasKuliah,
   },
   render: function Render({ form, endpoint, contentOverview, id }) {
      const { content, isLoading } = useGetQueryDetail<{
         krs_detail: Array<KrsDetail & { id: string }>;
         rencana_evaluasi: RencanaEvaluasi[];
         skala_nilai_kurikulum: SkalaNilaiKurikulum[];
      }>({
         endpoint,
         params: {
            id_kelas_kuliah: String(id),
            id_periode: String(contentOverview.periode.id_periode),
            id_matakuliah: String(contentOverview.id_matakuliah),
            id_program_studi: String(contentOverview.id_program_studi),
            id_tahun_kurikulum: String(contentOverview.id_tahun_kurikulum),
         },
      });

      useEffect(() => {
         if (!isLoading && content) {
            const { krs_detail } = content;

            form.reset(
               {
                  nilai: krs_detail.map((item) => {
                     const nilai_detail = item.nilai_detail as NilaiDetailEntry[];

                     return {
                        ...mapKrsDetailToFormValues(item),
                        krs: item.krs,
                        nilai_detail:
                           nilai_detail.length > 0
                              ? nilai_detail
                              : content.rencana_evaluasi.map((rencana) => ({
                                   id_krs_detail: item.id,
                                   id_rencana_evaluasi: rencana.id,
                                   id_unsur_nilai: rencana.id_unsur_nilai,
                                   bobot: rencana.bobot,
                                   nilai: String(0),
                                })),
                     };
                  }),
                  skala_nilai_kurikulum: content.skala_nilai_kurikulum ?? [],
                  id_tahun_kurikulum: String(contentOverview.id_tahun_kurikulum),
                  id_matakuliah: String(contentOverview.id_matakuliah),
                  sks: String(contentOverview.matakuliah_kurikulum.matakuliah.sks),
                  id_periode: String(contentOverview.periode.id_periode),
               },
               { keepDefaultValues: true },
            );
         }

         return () => {};
      }, [
         content,
         contentOverview.id_matakuliah,
         contentOverview.id_tahun_kurikulum,
         contentOverview.matakuliah_kurikulum.matakuliah.sks,
         contentOverview.periode.id_periode,
         form,
         isLoading,
      ]);

      const rencanaEvaluasiColumns =
         content?.rencana_evaluasi?.map((item, index) => ({
            header: (
               <Tooltip>
                  <TooltipTrigger>
                     {item.unsur_nilai.nama_singkat} {item.bobot}%
                  </TooltipTrigger>
                  <TooltipContent>{item.unsur_nilai.nama}</TooltipContent>
               </Tooltip>
            ),
            meta: {
               className: "text-center",
            },
            cell: ({ row }: { row: Row<KrsDetailFormValues> }) => {
               return (
                  <form.AppField name={`nilai[${row.index}].nilai_detail[${index}].nilai`}>
                     {(field) => (
                        <field.Input placeholder={item.unsur_nilai.nama_singkat} className="text-center" type="number" onFocus={true} />
                     )}
                  </form.AppField>
               );
            },
         })) ?? [];

      const columns = defineColumns<KrsDetailFormValues>()([
         {
            header: "no",
            cell: ({ row }) => {
               return row.index + 1;
            },
            meta: {
               className: "text-center",
            },
         },
         {
            header: "nim",
            accessorKey: "krs.riwayat_pendidikan.nim",
            meta: {
               className: "text-center",
            },
         },
         {
            header: "nama",
            accessorKey: "krs.riwayat_pendidikan.mahasiswa.nama_mahasiswa",
            meta: {
               className: "w-60",
            },
         },
         {
            header: "hadir",
            meta: {
               className: "text-center",
            },
         },
         ...rencanaEvaluasiColumns,
         {
            header: "nilai",
            meta: {
               className: "text-center",
            },
            cell: ({ row }) => {
               return (
                  <form.Subscribe selector={(state) => state?.values?.nilai?.[row.index]?.nilai_detail}>
                     {(item) => {
                        const nilai = item?.reduce(
                           (total, row) => total + ((Number(row?.bobot) || 0) * (Number(row?.nilai) || 0)) / 100,
                           0,
                        );

                        return nilai;
                     }}
                  </form.Subscribe>
               );
            },
         },
         {
            header: "grade",
            meta: {
               className: "text-center",
            },
            cell: ({ row }) => {
               return (
                  <form.Subscribe selector={(state) => state?.values?.nilai?.[row.index]?.nilai_detail}>
                     {(item) => {
                        const nilai = item?.reduce(
                           (total, row) => total + ((Number(row?.bobot) || 0) * (Number(row?.nilai) || 0)) / 100,
                           0,
                        );

                        return Number(nilai) > 0 && getSkalaNilai(Number(nilai), content?.skala_nilai_kurikulum)?.grade;
                     }}
                  </form.Subscribe>
               );
            },
         },
         {
            header: "lulus",
            meta: {
               className: "text-center",
            },
            cell: ({ row }) => {
               const original = row.original as KrsDetailFormValues & { krs: KrsDetail["krs"] };

               return (
                  <form.Subscribe selector={(state) => state?.values?.nilai?.[row.index]?.nilai_detail}>
                     {(item) => {
                        const nilai = item?.reduce(
                           (total, row) => total + ((Number(row?.bobot) || 0) * (Number(row?.nilai) || 0)) / 100,
                           0,
                        );

                        const skalaNilai = content?.skala_nilai_kurikulum;
                        const hasilNilai = getSkalaNilai(Number(nilai), skalaNilai);
                        const kurikulumProdi = original.krs.riwayat_pendidikan.program_studi.kurikulum_prodi.find(
                           (kp) => kp.id_tahun_kurikulum === contentOverview.id_tahun_kurikulum,
                        );
                        const mkKurikulum = kurikulumProdi?.matakuliah_kurikulum.find(
                           (mk) => mk.id_matakuliah === contentOverview.id_matakuliah,
                        );
                        const lulus = isNilaiLulus(Number(hasilNilai?.bobot), mkKurikulum?.skala_nilai.grade ?? "", skalaNilai);

                        return (
                           lulus && (
                              <Badge variant="default" className="border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                                 <Check className="text-emerald-600" />
                                 Lulus
                              </Badge>
                           )
                        );
                     }}
                  </form.Subscribe>
               );
            },
         },
      ]);

      return (
         <Skeleton loading={isLoading} className="mt-4" name="data_table">
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <form.Field mode="array" name="nilai">
                     {(field) => {
                        return <DataTable usePagination={false} columns={columns} data={field.state.value ?? []} />;
                     }}
                  </form.Field>
               </FieldGroup>
            </FieldSet>
         </Skeleton>
      );
   },
});
