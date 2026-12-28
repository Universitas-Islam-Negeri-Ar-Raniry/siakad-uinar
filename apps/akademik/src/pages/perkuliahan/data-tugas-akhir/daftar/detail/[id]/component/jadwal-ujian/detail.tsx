import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { endpoint } from "../../../../utils";
import { DetailItem, DetailList } from "@/lib/detail";
import { Separator } from "@/components/ui/separator";
import { DataTable } from "@/components/data-table";
import type { DosenPengujiTa } from "@/lib/types/dosen_penguji_ta";
import type { JadwalUjianTa } from "@/lib/types/jadwal_ujian_ta";
import { defineColumns } from "@/lib/define-columns";
import { formatTanggalID, joinNullable } from "@/lib/utils";
import { ModaPelaksanaanBadge } from "@/components/moda-pelaksanaan-badge";
import { Link } from "react-router-dom";
import { StatusAktifBadge } from "@/components/status-aktif-badge";
import DataTableAction from "@/components/data-table-action";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { Skeleton } from "boneyard-js/react";

export default function Detail({ detailID }: { detailID: string }) {
   const { content: contentDetail, isLoading: isLoadingDetail } = useGetQueryDetail<JadwalUjianTa>({
      endpoint: `${endpoint}/jadwal-ujian`,
      id: detailID,
   });

   const handleDelete = useDeleteMutation({
      url: `${endpoint}/jadwal-ujian/hapus-penguji`,
      refetchQuery: [[`${endpoint}/jadwal-ujian`]],
   });

   return (
      <Skeleton loading={isLoadingDetail} name="perkuliahan_data_tugas_akhir_daftar_detail_component_jadwal_ujian_detail">
         <div className="mt-4">
            <Separator />
            <FieldSet className="mt-4">
               <FieldGroup className="gap-3">
                  <div className="row">
                     <DetailList col="6">
                        <DetailItem label="Tanggal Ujian" value={formatTanggalID(contentDetail?.tanggal_ujian)} />
                        <DetailItem label="Waktu Mulai" value={String(contentDetail?.jam_mulai?.waktu)} />
                        <DetailItem label="Waktu Selesai" value={String(contentDetail?.jam_selesai?.waktu)} />
                        <DetailItem label="Tahap Ujian" value={contentDetail?.tahap_aturan_tugas_akhir?.tahap_tugas_akhir?.nama} />
                     </DetailList>
                     <DetailList col="6">
                        <DetailItem label="Jenis Ruangan" value={<ModaPelaksanaanBadge moda={contentDetail?.jenis_ruangan} />} />
                        <DetailItem
                           label="Ruang Ujian"
                           value={joinNullable(
                              contentDetail?.ruang_kuliah?.kode,
                              contentDetail?.ruang_kuliah?.nama,
                              contentDetail?.ruang_kuliah?.keterangan,
                           )}
                        />
                        <DetailItem
                           label="URL Ujian Daring"
                           value={
                              <Link target="_blank" to={String(contentDetail?.url_ujian)}>
                                 {contentDetail?.url_ujian}
                              </Link>
                           }
                        />
                        <DetailItem label="Ujian mengulang/perbaikan" value={<StatusAktifBadge aktif={contentDetail?.mengulang} />} />
                     </DetailList>
                  </div>
               </FieldGroup>
            </FieldSet>
            <FieldSet className="mt-4">
               <FieldLegend>Dosen Penguji</FieldLegend>
               <FieldGroup className="gap-3">
                  <DataTable
                     usePagination={false}
                     data={contentDetail?.dosen_penguji_ta ?? []}
                     total={contentDetail?.dosen_penguji_ta?.length ?? 0}
                     columns={columns((id: string) => handleDelete.mutate(id))}
                  />
               </FieldGroup>
            </FieldSet>
         </div>
      </Skeleton>
   );
}

const columns = (onDelete: (id: string) => void) =>
   defineColumns<DosenPengujiTa>()([
      {
         header: "aksi",
         meta: { className: "text-center w-20" },
         cell: ({ row }) => {
            const { original } = row;
            return <DataTableAction id={String(original?.id)} useDelete={true} useDetail={false} useEdit={false} onDelete={onDelete} />;
         },
      },
      {
         header: "penguji ke",
         meta: { className: "text-center" },
         accessorKey: "penguji_ke",
      },
      {
         header: "nip",
         accessorKey: "nip",
      },
      {
         header: "nama",
         accessorKey: "nama",
      },
   ]);
