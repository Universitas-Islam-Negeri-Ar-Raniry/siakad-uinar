import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { defineColumns } from "@/lib/define-columns";
import { cn, formatNumber } from "@/lib/utils";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { Edit } from "lucide-react";
import { lazy, useCallback, useEffect, useMemo, useRef } from "react";
import { useParams } from "react-router-dom";
import { seleksiPendaftaranEndpoint, type SeleksiPendaftaranRow } from "../../../utils";
import { KodeNama, RingkasanPeriode, Section, type TabProps } from "./shared";
import { seleksiPendaftaranRefetchQuery, useSeleksiPendaftaran } from "./use-seleksi-pendaftaran";
import type { SeleksiPendaftaranFormProps } from "./use-seleksi-pendaftaran-form";

const SeleksiPendaftaranFormTambah = lazy(() => import("./seleksi-pendaftaran-form-tambah"));
const SeleksiPendaftaranFormUbah = lazy(() => import("./seleksi-pendaftaran-form-ubah"));

/** State form dikelola halaman detail karena tombol Tambah/Batal/Simpan ada di header kartu. */
export type SeleksiPendaftaranTabProps = TabProps &
   Pick<SeleksiPendaftaranFormProps, "onPendingChange"> & {
      openForms: boolean;
      /** Id seleksi pendaftaran yang diubah; kosong berarti tambah data. */
      detailID: string;
      onEdit: (id: string) => void;
      onCloseForms: () => void;
   };

export default function TahapanSeleksi({
   content,
   openForms,
   detailID,
   onEdit,
   onCloseForms,
   onPendingChange,
}: SeleksiPendaftaranTabProps) {
   const { id = "" } = useParams();

   const { results, total, isLoading } = useSeleksiPendaftaran(id);
   const totalPersentase = useMemo(() => results.reduce((sum, item) => sum + (Number(item.persentase) || 0), 0), [results]);

   const { mutate } = useDeleteMutation({
      url: seleksiPendaftaranEndpoint,
      refetchQuery: seleksiPendaftaranRefetchQuery,
   });

   // `mutate` berganti referensi tiap render; dibungkus agar kolom tidak dibuat ulang.
   const mutateRef = useRef(mutate);
   useEffect(() => {
      mutateRef.current = mutate;
   });
   const onDelete = useCallback((rowId: string) => mutateRef.current(rowId), []);

   const columns = useMemo(
      () =>
         defineColumns<SeleksiPendaftaranRow>()([
            {
               header: "aksi",
               accessorKey: "id",
               cell: ({ row }) => (
                  <DataTableAction
                     id={row.original.id}
                     onDelete={onDelete}
                     useDetail={false}
                     customEditButton={
                        <Button
                           className="h-6"
                           variant="outline"
                           onClick={() => onEdit(row.original.id)}
                           aria-label={`Ubah tahapan seleksi ${row.original.jenis_seleksi?.nama ?? ""}`}
                        >
                           <Edit />
                        </Button>
                     }
                  />
               ),
               meta: { className: "w-24 text-center" },
            },
            {
               header: "urutan",
               accessorKey: "urutan",
               cell: ({ getValue }) => <span className="tabular-nums">{String(getValue())}</span>,
               meta: { className: "w-20 text-center" },
            },
            {
               id: "jenis_seleksi",
               header: "jenis seleksi",
               cell: ({ row }) => <KodeNama value={row.original.jenis_seleksi} />,
               meta: { className: "whitespace-normal" },
            },
            {
               id: "jumlah_jadwal",
               header: "jadwal",
               cell: ({ row }) => {
                  const jumlah = row.original._count?.jadwal_seleksi_pendaftaran ?? 0;
                  return jumlah > 0 ? (
                     <span className="tabular-nums">{jumlah} jadwal</span>
                  ) : (
                     <span className="text-muted-foreground">Belum ada</span>
                  );
               },
               meta: { className: "w-28 text-center" },
            },
            {
               header: "persentase",
               accessorKey: "persentase",
               cell: ({ getValue }) => <span className="tabular-nums">{formatNumber(getValue() as string | number)}%</span>,
               meta: { className: "w-28 text-right" },
            },
         ]),
      [onDelete, onEdit],
   );

   if (openForms) {
      return (
         <div className="space-y-4">
            <RingkasanPeriode content={content} />
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_seleksi_pendaftaran_forms">
               {detailID ? (
                  <SeleksiPendaftaranFormUbah
                     idPeriodePendaftaran={id}
                     idSeleksiPendaftaran={detailID}
                     onSuccess={onCloseForms}
                     onPendingChange={onPendingChange}
                  />
               ) : (
                  <SeleksiPendaftaranFormTambah idPeriodePendaftaran={id} onSuccess={onCloseForms} onPendingChange={onPendingChange} />
               )}
            </BoneSuspense>
         </div>
      );
   }

   return (
      <Section
         title="Seleksi Pendaftaran"
         description="Tahapan seleksi yang diikuti pendaftar sesuai urutan beserta bobotnya. Ruang dan jadwal diatur di tab Jadwal Seleksi."
      >
         <RingkasanPeriode content={content} />
         <p className="text-sm text-muted-foreground">
            {isLoading ? (
               "Memuat tahapan seleksi..."
            ) : (
               <>
                  {total} tahapan seleksi, total bobot{" "}
                  <span className={cn("font-medium tabular-nums", totalPersentase > 100 ? "text-destructive" : "text-foreground")}>
                     {formatNumber(totalPersentase)}%
                  </span>
                  .
               </>
            )}
         </p>
         <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_tahapan_seleksi_table">
            <div className="overflow-x-auto">
               <DataTable columns={columns} data={results} total={total} usePagination={false} getRowId={(row) => row.id} />
            </div>
         </Skeleton>
      </Section>
   );
}
