import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { endpoint, type DosenPenilai } from "../../../../utils";
import type { TugasAkhir } from "@/lib/types/tugas_akhir";
import _ from "lodash";
import { Separator } from "@/components/ui/separator";
import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { enumToLabel, formatNumber } from "@/lib/utils";
import { DataTable } from "@/components/data-table";
import { defineColumns } from "@/lib/define-columns";
import type { KomposisiNilaiTugasAkhir } from "@/lib/types/komposisi_nilai_tugas_akhir";
import type { JenisKomposisiNilaiTa } from "@/lib/types/jenis_komposisi_nilai_ta";
import { jenis_komposisi_nilai_ta } from "@/lib/types/jenis_komposisi_nilai_ta";
import { lazy } from "react";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const ViewNilaiKomponen = lazy(() => import("./v-nilai-komponen"));
const ViewNilaiMatakuliah = lazy(() => import("./v-nilai-matakuliah"));

export default function Index({ contentDetail }: { contentDetail: TugasAkhir }) {
   const { content, isLoading } = useGetQueryDetail<TugasAkhir>({
      endpoint: `${endpoint}/nilai-akhir`,
      params: {
         id_tugas_akhir: String(contentDetail?.id),
      },
   });

   const groupKomposisi = _.groupBy(content?.aturan_tugas_akhir?.komposisi_nilai_tugas_akhir, "jenis");

   const merged: DosenPenilai[] = [
      ...(content?.dosen_penguji_ta ?? []).map(({ nilai_dosen_penguji_ta, ...item }) => ({
         ...item,
         jenis: jenis_komposisi_nilai_ta.PENGUJI,
         dosen_penilai: nilai_dosen_penguji_ta,
      })),
      ...(content?.dosen_pembimbing_ta ?? []).map(({ nilai_dosen_pembimbing_ta, ...item }) => ({
         ...item,
         jenis: jenis_komposisi_nilai_ta.PEMBIMBING,
         dosen_penilai: nilai_dosen_pembimbing_ta,
      })),
   ];

   return (
      <Skeleton loading={isLoading} name="data_table">
         <div className="mt-4">
            <Separator />
            {Object.keys(groupKomposisi).map((jenis) => {
               return (
                  <FieldSet className="mt-4" key={jenis}>
                     <FieldLegend>Penilaian Dosen {enumToLabel(jenis)}</FieldLegend>
                     <FieldGroup>
                        <DataTable
                           usePagination={false}
                           showTotal={false}
                           data={groupKomposisi[jenis]}
                           columns={columns(jenis as JenisKomposisiNilaiTa, merged)}
                        />
                     </FieldGroup>
                  </FieldSet>
               );
            })}
            <BoneSuspense className="mt-4" name="data_table">
               <ViewNilaiKomponen content={content} />
            </BoneSuspense>
            <BoneSuspense className="mt-4" name="data_table">
               <ViewNilaiMatakuliah contentDetail={contentDetail} />
            </BoneSuspense>
         </div>
      </Skeleton>
   );
}

const columns = (jenis: JenisKomposisiNilaiTa, listDosen: DosenPenilai[]) =>
   defineColumns<KomposisiNilaiTugasAkhir>()([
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
         cell: ({ row }) => {
            const { original } = row;
            return `${formatNumber(original?.persentase)}%`;
         },
      },
      {
         header: `dosen ${jenis}`,
         meta: { className: "text-center" },
         columns:
            listDosen
               .filter((e) => e.jenis === jenis)
               .map((item) => ({
                  header: (
                     <>
                        {item.nama}
                        <br />
                        {item.nip}
                     </>
                  ),
                  meta: { className: "text-center" },
                  cell: ({ row }) => {
                     const { original } = row;

                     return item.dosen_penilai.find((e) => e.id_komposisi_nilai_tugas_akhir === original.id)?.nilai ?? "-";
                  },
               })) ?? [],
      },
   ]);
