import { DataTable } from "@/components/data-table";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import type { KelasKuliahDosenPengajar } from "@/lib/types/kelas_kuliah_dosen_pengajar";
import { joinNullable } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import dayjs from "dayjs";
import "dayjs/locale/id";
import utc from "dayjs/plugin/utc";
dayjs.extend(utc);
dayjs.locale("id");

export default function DosenPengajar({ id, endpoint }: { id: string; endpoint: string }) {
   const { content, isLoading } = useGetQueryDetail<KelasKuliahDosenPengajar[]>({
      endpoint,
      params: {
         id_kelas_kuliah: String(id),
      },
   });

   const jumlahPertemuan = content?.[0]?.kelas_kuliah.jumlah_pertemuan;

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <DataTable
                  total={content.length ?? 0}
                  columns={defineColumns<KelasKuliahDosenPengajar>()([
                     {
                        header: "Dosen Pengajar",
                        cell: ({ row }) => {
                           const { original } = row;
                           return joinNullable(original.nip_dosen_pengajar, original.nama_dosen_pengajar);
                        },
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
                        meta: {
                           className: "text-center",
                        },
                        cell: ({ row }) => {
                           const { original } = row;
                           console.log(original);
                           // const jadwal = original.kelas_kuliah_jadwal.map((j) => {
                           //    const hari = dayjs(j.tanggal).locale("id").format("dddd");
                           //    const jamMulai = dayjs.utc(j.jam_mulai.waktu).format("HH:mm");
                           //    const jamSelesai = dayjs.utc(j.jam_selesai.waktu).format("HH:mm");
                           //    return `${hari}, ${jamMulai} - ${jamSelesai}`;
                           // });
                           // return [...new Set(jadwal)].join(" | ");
                        },
                     },
                     {
                        header: jumlahPertemuan ? `Seluruh Sesi (1-${jumlahPertemuan})` : "sesi",
                        meta: {
                           className: "text-center",
                        },
                        cell: ({ row }) => {
                           const { original } = row;
                           const sesiList = original.kelas_kuliah_jadwal.map((j) => j.sesi).sort((a, b) => a - b);
                           return [...new Set(sesiList)].join(", ");
                        },
                     },
                  ])}
                  data={content ?? []}
               />
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
