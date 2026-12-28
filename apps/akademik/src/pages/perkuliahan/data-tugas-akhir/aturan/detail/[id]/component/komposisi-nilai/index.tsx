import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import { endpoint } from "../../../../utils";
import type { KomposisiNilaiTugasAkhir } from "@/lib/types/komposisi_nilai_tugas_akhir";
import _ from "lodash";
import { jenis_komposisi_nilai_ta, type JenisKomposisiNilaiTa } from "@/lib/types/jenis_komposisi_nilai_ta";
import { TableCell, TableRow } from "@/components/ui/table";
import type { KomponenKomposisiNilaiTa } from "@/lib/types/komponen_komposisi_nilai_ta";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { DetailItem, DetailList } from "@/lib/detail";
import { enumToLabel, useSelectOptions } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { Skeleton } from "boneyard-js/react";

export default function Index({ id_aturan_tugas_akhir }: { id_aturan_tugas_akhir: string }) {
   const { content: results, isLoading } = useGetQueryDetail<{
      komposisi_nilai_tugas_akhir: KomposisiNilaiTugasAkhir[];
      komponen_komposisi_nilai_ta: KomponenKomposisiNilaiTa[];
   }>({
      endpoint: `${endpoint}/komposisi-nilai-tugas-akhir`,
      params: { id_aturan_tugas_akhir },
   });

   const optionsJenisKomposisi = useSelectOptions(
      Object.keys(jenis_komposisi_nilai_ta).map((item) => ({
         value: item,
         label: enumToLabel(item),
      })),
      "value",
      "label",
   );

   const data = _.groupBy(results?.komposisi_nilai_tugas_akhir, "jenis");
   const komponen = _.keyBy(results?.komponen_komposisi_nilai_ta, "jenis");

   return (
      <Skeleton loading={isLoading} name="perkuliahan_data_tugas_akhir_aturan_detail_komposisi_nilai">
         <div className="mt-4">
            <Separator />
            <FieldSet className="mt-4">
               <FieldLegend>Komposisi Nilai Tugas Akhir</FieldLegend>
               <FieldGroup className="gap-3">
                  <div className="row">
                     <DetailList col="12">
                        {optionsJenisKomposisi.map((item) => (
                           <DetailItem key={item.value} label={item.label} value={`${komponen[item.value]?.persentase ?? 0}%`} />
                        ))}
                     </DetailList>
                  </div>

                  {Object.keys(data).map((jenis) => {
                     return (
                        <DataTable
                           usePagination={false}
                           data={data[jenis] ?? []}
                           columns={columns(jenis as JenisKomposisiNilaiTa)}
                           total={data[jenis].length ?? 0}
                           key={jenis}
                           useTableFooter={true}
                           tableFooterNode={
                              <TableRow>
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words" />
                                 <TableCell className="font-medium h-8 p-2 whitespace-normal wrap-break-words text-center">
                                    {(data[jenis] ?? []).reduce((total, item) => total + Number(item?.persentase ?? 0), 0)}%
                                 </TableCell>
                              </TableRow>
                           }
                        />
                     );
                  })}
               </FieldGroup>
            </FieldSet>
         </div>
      </Skeleton>
   );
}

const columns = (jenis: JenisKomposisiNilaiTa) =>
   defineColumns<KomposisiNilaiTugasAkhir>()([
      {
         header: jenis,
         meta: { className: "text-center" },
         columns: [
            {
               header: "unsur nilai",
               accessorKey: "unsur_nilai_tugas_akhir.nama",
            },
            {
               header: "persentase",
               meta: { className: "text-center" },
               cell: ({ row }) => {
                  const { original } = row;
                  return `${original?.persentase}%`;
               },
            },
         ],
      },
   ]);
