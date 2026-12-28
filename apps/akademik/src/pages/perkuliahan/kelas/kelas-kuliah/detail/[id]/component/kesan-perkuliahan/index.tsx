import { DataTable } from "@/components/data-table";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import type { KelasKuliahJadwal } from "@/lib/types/kelas_kuliah_jadwal";
import { formatTanggalID } from "@/lib/utils";
import { sanitizeRichText } from "@/lib/sanitize";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { Skeleton } from "boneyard-js/react";

dayjs.extend(utc);

export default function Index({ id, endpoint }: { id: string; endpoint: string }) {
   const { content, isLoading } = useGetQueryDetail<KelasKuliahJadwal[]>({
      endpoint,
      params: {
         id_kelas_kuliah: String(id),
      },
   });

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <DataTable
                  total={content.length ?? 0}
                  data={content ?? []}
                  columns={defineColumns<KelasKuliahJadwal>()([
                     {
                        header: "sesi",
                        accessorKey: "sesi",
                        meta: {
                           className: "text-center",
                        },
                     },
                     {
                        header: "hari & waktu",
                        cell: ({ row }) => {
                           const { original } = row;
                           return (
                              <>
                                 {formatTanggalID(original.tanggal)}
                                 <br />
                                 {/* {joinNullable(
                                 dayjs.utc(original.jam_mulai.waktu).format("HH:mm"),
                                 dayjs.utc(original.jam_selesai.waktu).format("HH:mm"),
                              )} */}
                              </>
                           );
                        },
                     },
                     {
                        header: "pengajar",
                        cell: ({ row }) => {
                           const { original } = row;
                           return (
                              <>
                                 {original.kelas_kuliah_dosen_pengajar.nama_dosen_pengajar}
                                 <br />
                                 {original.kelas_kuliah_dosen_pengajar.nip_dosen_pengajar}
                              </>
                           );
                        },
                     },
                     {
                        header: "materi",
                        cell: ({ row }) => {
                           const { original } = row;
                           return <div dangerouslySetInnerHTML={{ __html: sanitizeRichText(original.realisasi_materi) }} />;
                        },
                     },
                     {
                        header: "realisasi",
                        cell: ({ row }) => {
                           const { original } = row;
                           return <div dangerouslySetInnerHTML={{ __html: sanitizeRichText(original.realisasi_materi) }} />;
                        },
                     },
                     {
                        header: "kesan",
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
