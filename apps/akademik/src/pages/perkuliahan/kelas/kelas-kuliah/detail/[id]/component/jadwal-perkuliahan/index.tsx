import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { StatusJadwalBadge } from "@/components/status-jadwal-badge";
import { Button } from "@/components/ui/button";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { defineColumns } from "@/lib/define-columns";
import type { KelasKuliahJadwal } from "@/lib/types/kelas_kuliah_jadwal";
import { joinNullable } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { Edit } from "lucide-react";

export default function Index({
   id,
   endpoint,
   setIDEdit,
   setOpenForms,
}: {
   id: string;
   endpoint: string;
   setIDEdit: (id: string) => void;
   setOpenForms: (status: boolean) => void;
}) {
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
                  columns={defineColumns<KelasKuliahJadwal>()([
                     {
                        accessorKey: "id",
                        cell: ({ getValue }) => {
                           return (
                              <DataTableAction
                                 id={String(getValue())}
                                 useDelete={false}
                                 customEditButton={
                                    <Button
                                       className="h-6"
                                       variant="outline"
                                       onClick={() => {
                                          setIDEdit(String(getValue()));
                                          setOpenForms(true);
                                       }}
                                    >
                                       <Edit />
                                    </Button>
                                 }
                              />
                           );
                        },
                        meta: {
                           className: "w-25 text-center",
                        },
                     },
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
                           console.log(original);
                           // return (
                           //    <>
                           //       {joinNullable(formatTanggalID(original.tanggal))}
                           //       <br />
                           //       {joinNullable(
                           //          dayjs(original.jam_mulai.waktu).format("HH:MM A"),
                           //          dayjs(original.jam_selesai.waktu).format("HH:MM A"),
                           //       )}
                           //    </>
                           // );
                        },
                     },
                     {
                        header: "ruang kuliah",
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
                        header: "jenis",
                        accessorKey: "jenis_pertemuan.nama",
                        meta: {
                           className: "text-center",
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
                        header: "status",
                        cell: ({ row }) => {
                           const { original } = row;
                           return <StatusJadwalBadge status={original.status_jadwal} />;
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
