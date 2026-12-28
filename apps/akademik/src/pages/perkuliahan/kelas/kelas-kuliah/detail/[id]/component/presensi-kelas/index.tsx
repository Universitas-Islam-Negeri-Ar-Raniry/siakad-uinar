import { DataTable } from "@/components/data-table";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import type { KelasKuliah } from "@/lib/types/kelas_kuliah";
import type { KelasKuliahJadwal } from "@/lib/types/kelas_kuliah_jadwal";
import { formatTanggalID, joinNullable, refetchByMatcher } from "@/lib/utils";
import { sanitizeRichText } from "@/lib/sanitize";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { lazy } from "react";
import { useAppForm } from "@/hooks/form";
import { useSubmitData } from "@/hooks/use-submit-data";
import { Skeleton } from "boneyard-js/react";

type KelasKuliahJadwalWithCount = KelasKuliahJadwal & { _count: { presensi_mahasiswa: number } };

dayjs.extend(utc);

const DialoadPresensi = lazy(() =>
   import("./dialoag-presensi").then((module) => ({
      default: module.DialoadPresensi,
   })),
);

export default function Index({ id, endpoint }: { id: string; endpoint: string }) {
   const { content, isLoading } = useGetQueryDetail<KelasKuliahJadwalWithCount[]>({
      endpoint,
      params: {
         id_kelas_kuliah: String(id),
      },
   });

   const form = useAppForm({
      defaultValues: {
         id_kelas_kuliah_jadwal: "",
         status: {} as Record<string, string>,
      },
      onSubmit: ({ value }) => {
         onSubmit(value);
      },
   });

   const { onSubmit, isPending } = useSubmitData({
      form,
      endpoint,
      redirect: false,
      onSuccessCallback: (res) => {
         const { success } = res;
         if (success) {
            refetchByMatcher(endpoint);
         }
      },
   });

   return (
      <Skeleton loading={isLoading} className="mt-4" name="data_table">
         <FieldSet className="mt-4">
            <FieldGroup className="gap-3">
               <DataTable
                  total={content.length ?? 0}
                  data={content ?? []}
                  columns={defineColumns<KelasKuliahJadwalWithCount>()([
                     {
                        header: "sesi",
                        accessorKey: "sesi",
                        meta: {
                           className: "text-center",
                        },
                     },
                     {
                        header: "hari & waktu",
                        meta: {
                           className: "text-center",
                        },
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
                        header: "Rencana & Realisasi Materi",
                        cell: ({ row }) => {
                           const { original } = row;
                           return (
                              <>
                                 <div
                                    dangerouslySetInnerHTML={{
                                       __html: original.rencana_materi ? sanitizeRichText(original.rencana_materi) : "-",
                                    }}
                                 />
                                 <Separator />
                                 <div
                                    dangerouslySetInnerHTML={{
                                       __html: original.realisasi_materi ? sanitizeRichText(original.realisasi_materi) : "-",
                                    }}
                                 />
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
                        header: "ruangan",
                        cell: ({ row }) => {
                           const { original } = row;
                           return joinNullable(
                              original?.ruang_kuliah?.kode,
                              original?.ruang_kuliah?.nama,
                              original?.ruang_kuliah?.keterangan,
                           );
                        },
                     },
                     {
                        header: "hadir",
                        meta: {
                           className: "text-center",
                        },
                        accessorKey: "_count.presensi_mahasiswa",
                     },
                     {
                        header: "%",
                        meta: {
                           className: "text-center",
                        },
                        cell: ({ row }) => {
                           const { original } = row;

                           const mahasiswaHadir = original._count.presensi_mahasiswa;
                           const jumlahPesertaKelas = (original.kelas_kuliah as KelasKuliah & { _count: { krs_detail: number } })._count
                              .krs_detail;

                           return ((mahasiswaHadir / jumlahPesertaKelas) * 100).toFixed(2);
                        },
                     },
                     {
                        header: "absen",
                        meta: {
                           className: "text-center",
                        },
                        cell: ({ row }) => {
                           const { original } = row;

                           return (
                              <DialoadPresensi
                                 form={form}
                                 original={original}
                                 isPending={isPending}
                                 id_kelas_kuliah_jadwal={String(original.id)}
                              />
                           );
                        },
                     },
                  ])}
               />
            </FieldGroup>
         </FieldSet>
      </Skeleton>
   );
}
