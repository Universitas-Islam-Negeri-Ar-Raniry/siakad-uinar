import { withForm } from "@/hooks/form";
import type { TugasAkhir } from "@/lib/types/tugas_akhir";
import { appFormsValues, endpoint } from "../../../../utils";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { Separator } from "@/components/ui/separator";
import { lazy, useEffect } from "react";
import { mapKomposisiNilaiTugasAkhirToFormValues, type KomposisiNilaiTugasAkhirFormValues } from "@/lib/types/komposisi_nilai_tugas_akhir";
import { mapUnsurNilaiTugasAkhirToFormValues } from "@/lib/types/unsur_nilai_tugas_akhir";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { DataTable } from "@/components/data-table";
import { enumToLabel, formatNumber } from "@/lib/utils";
import { defineColumns } from "@/lib/define-columns";
import { mapDosenPengujiTaToFormValues } from "@/lib/types/dosen_penguji_ta";
import { nilaiDosenPengujiTaFormDefaults } from "@/lib/types/nilai_dosen_penguji_ta";
import { getFieldError } from "@/hooks/get-field-error";
import { TableCell, TableRow } from "@/components/ui/table";
import { mapDosenPembimbingTaToFormValues } from "@/lib/types/dosen_pembimbing_ta";
import { nilaiDosenPembimbingTaFormDefaults } from "@/lib/types/nilai_dosen_pembimbing_ta";
import { composeValidators, lessThan } from "@/hooks/validation-schema";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

export const FormsNilaiAkhir = withForm({
   defaultValues: appFormsValues,
   props: {
      contentDetail: {} as TugasAkhir,
   },
   render: function Render({ form, contentDetail }) {
      const NilaiKomponen = lazy(() =>
         import("./nilai-komponen").then((module) => ({
            default: module.NilaiKomponen,
         })),
      );
      const NilaiMatakuliah = lazy(() =>
         import("./nilai-matakuliah").then((module) => ({
            default: module.NilaiMatakuliah,
         })),
      );

      const { content, isLoading } = useGetQueryDetail<TugasAkhir>({
         endpoint: `${endpoint}/nilai-akhir`,
         params: {
            id_tugas_akhir: String(contentDetail?.id),
         },
      });

      useEffect(() => {
         if (isLoading || !content) return;

         form.reset(
            {
               ...appFormsValues,
               nilai_akhir: {
                  id_jenis_aktivitas_mahasiswa: String(
                     contentDetail?.tahap_aturan_tugas_akhir?.aturan_tugas_akhir?.id_jenis_aktivitas_mahasiswa,
                  ),
                  id_riwayat_pendidikan: String(contentDetail?.id_riwayat_pendidikan),
                  id_tahun_kurikulum: String(contentDetail?.riwayat_pendidikan?.id_tahun_kurikulum),
                  id_program_studi: String(contentDetail?.riwayat_pendidikan?.id_prodi),
                  penguji:
                     content?.aturan_tugas_akhir?.komposisi_nilai_tugas_akhir
                        ?.filter((e) => e.jenis === "PENGUJI")
                        ?.map((komposisi) => ({
                           ...mapKomposisiNilaiTugasAkhirToFormValues(komposisi),
                           unsur_nilai_tugas_akhir: mapUnsurNilaiTugasAkhirToFormValues(komposisi.unsur_nilai_tugas_akhir),
                           dosen_penilai: content?.dosen_penguji_ta?.map((dp) => ({
                              ...mapDosenPengujiTaToFormValues(dp),
                              nilai_dosen: {
                                 ...nilaiDosenPengujiTaFormDefaults,
                                 id_dosen_penguji_ta: String(dp.id),
                                 id_komposisi_nilai_tugas_akhir: String(komposisi.id),
                                 persentase: String(komposisi.persentase),
                                 nilai: String(
                                    dp.nilai_dosen_penguji_ta?.find((e) => e.id_komposisi_nilai_tugas_akhir === komposisi.id)?.nilai ?? 0,
                                 ),
                              },
                           })),
                        })) ?? [],
                  pembimbing:
                     content?.aturan_tugas_akhir?.komposisi_nilai_tugas_akhir
                        ?.filter((e) => e.jenis === "PEMBIMBING")
                        ?.map((komposisi) => ({
                           ...mapKomposisiNilaiTugasAkhirToFormValues(komposisi),
                           unsur_nilai_tugas_akhir: mapUnsurNilaiTugasAkhirToFormValues(komposisi.unsur_nilai_tugas_akhir),
                           dosen_penilai: content?.dosen_pembimbing_ta?.map((dp) => ({
                              ...mapDosenPembimbingTaToFormValues(dp),
                              nilai_dosen: {
                                 ...nilaiDosenPembimbingTaFormDefaults,
                                 id_dosen_pembimbing_ta: String(dp.id),
                                 id_komposisi_nilai_tugas_akhir: String(komposisi.id),
                                 persentase: String(komposisi.persentase),
                                 nilai: String(
                                    dp.nilai_dosen_pembimbing_ta?.find((e) => e.id_komposisi_nilai_tugas_akhir === komposisi.id)?.nilai ??
                                       0,
                                 ),
                              },
                           })),
                        })) ?? [],
               },
            },
            { keepDefaultValues: true },
         );

         return () => {};
      }, [
         content,
         contentDetail?.id_riwayat_pendidikan,
         contentDetail?.riwayat_pendidikan?.id_prodi,
         contentDetail?.riwayat_pendidikan?.id_tahun_kurikulum,
         contentDetail?.tahap_aturan_tugas_akhir?.aturan_tugas_akhir?.id_jenis_aktivitas_mahasiswa,
         form,
         isLoading,
      ]);

      const listDosen = {
         penguji: content?.dosen_penguji_ta ?? [],
         pembimbing: content?.dosen_pembimbing_ta ?? [],
      };

      return (
         <Skeleton loading={isLoading} name="data_table">
            <div className="mt-4">
               <Separator />
               {(["penguji", "pembimbing"] as const).map((jenis) => (
                  <FieldSet className="mt-4" key={jenis}>
                     <FieldLegend>Penilaian Dosen {enumToLabel(jenis)}</FieldLegend>
                     <FieldGroup>
                        <form.Field mode="array" name={`nilai_akhir.${jenis}`}>
                           {(jenisField) => (
                              <DataTable
                                 usePagination={false}
                                 showTotal={false}
                                 data={jenisField.state.value ?? []}
                                 columns={defineColumns<KomposisiNilaiTugasAkhirFormValues>()([
                                    {
                                       header: "no",
                                       meta: { className: "text-center" },
                                       cell: ({ row }) => row.index + 1,
                                    },
                                    {
                                       header: "komposisi nilai",
                                       accessorKey: "unsur_nilai_tugas_akhir.nama",
                                    },
                                    {
                                       header: "persentase",
                                       meta: { className: "text-center" },
                                       cell: ({ row }) => `${formatNumber(row.original?.persentase)}%`,
                                    },
                                    {
                                       header: `dosen ${jenis}`,
                                       meta: { className: "text-center" },
                                       columns:
                                          listDosen[jenis]?.map((item, idx) => ({
                                             header: (
                                                <>
                                                   {item.nama}
                                                   <br />
                                                   {item.nip}
                                                </>
                                             ),
                                             meta: { className: "text-center" },
                                             cell: ({ row }) => (
                                                <form.AppField
                                                   name={`nilai_akhir.${jenis}[${row.index}].dosen_penilai[${idx}].nilai_dosen.nilai`}
                                                   validators={{
                                                      onChange: ({ value }) =>
                                                         composeValidators((val) => lessThan(val, 100))(String(value)),
                                                   }}
                                                >
                                                   {(subField) => (
                                                      <subField.Input
                                                         className="text-center h-7"
                                                         type="number"
                                                         onFocus={true}
                                                         error={getFieldError(subField)}
                                                      />
                                                   )}
                                                </form.AppField>
                                             ),
                                          })) ?? [],
                                    },
                                 ])}
                                 useTableFooter={true}
                                 tableFooterNode={
                                    <form.Subscribe selector={(state) => state.values.nilai_akhir[jenis]}>
                                       {(value) => {
                                          // 1. Menghitung Nilai Total terbobot per Dosen
                                          const totalPerDosen = (index: number) =>
                                             value?.reduce((total, unsur) => {
                                                const nilai = Number(unsur.dosen_penilai?.[index]?.nilai_dosen?.nilai) || 0;
                                                const persentase = Number(unsur.persentase) || 0;
                                                return total + (nilai * persentase) / 100;
                                             }, 0) ?? 0;

                                          // 2. Menghitung Rerata Nilai dari Seluruh Dosen (Total Nilai semua Dosen / Jumlah Dosen)
                                          const rerataSemuaDosen = () => {
                                             if (!listDosen[jenis].length) return 0;

                                             const totalSemuaDosen = listDosen[jenis].reduce((acc, _, idx) => acc + totalPerDosen(idx), 0);
                                             return formatNumber(totalSemuaDosen / listDosen[jenis].length);
                                          };

                                          return (
                                             <>
                                                <TableRow>
                                                   <TableCell
                                                      className="font-medium h-8 p-2 whitespace-normal wrap-break-words"
                                                      colSpan={3}
                                                   >
                                                      Total
                                                   </TableCell>
                                                   {listDosen[jenis].map((item, idx) => (
                                                      <TableCell
                                                         className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center"
                                                         key={item.id}
                                                      >
                                                         {formatNumber(totalPerDosen(idx))}
                                                      </TableCell>
                                                   ))}
                                                </TableRow>
                                                <TableRow>
                                                   <TableCell
                                                      className="font-medium h-8 p-2 whitespace-normal wrap-break-words"
                                                      colSpan={3}
                                                   >
                                                      Rerata Nilai Dosen {enumToLabel(jenis)}
                                                   </TableCell>
                                                   <TableCell
                                                      className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center"
                                                      colSpan={listDosen[jenis].length}
                                                   >
                                                      {rerataSemuaDosen()}
                                                   </TableCell>
                                                </TableRow>
                                             </>
                                          );
                                       }}
                                    </form.Subscribe>
                                 }
                              />
                           )}
                        </form.Field>
                     </FieldGroup>
                  </FieldSet>
               ))}
               <BoneSuspense name="data_table" className="mt-4">
                  <NilaiKomponen form={form} content={content} />
               </BoneSuspense>
               <BoneSuspense className="mt-4" name="data_table">
                  <NilaiMatakuliah form={form} contentDetail={contentDetail} content={content} />
               </BoneSuspense>
            </div>
         </Skeleton>
      );
   },
});
