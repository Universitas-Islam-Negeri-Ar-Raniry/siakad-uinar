import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { defineColumns } from "@/lib/define-columns";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { enumToLabel } from "@/lib/utils";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { Check, Edit, Minus } from "lucide-react";
import { lazy, useCallback, useEffect, useMemo, useRef } from "react";
import { useParams } from "react-router-dom";
import { kuesionerPendaftaranEndpoint, type KuesionerPendaftaranRow } from "../../../utils";
import { RingkasanPeriode, Section, type TabProps } from "./shared";
import { kuesionerRefetchQuery, useKuesioner } from "./use-kuesioner";
import type { KuesionerFormProps } from "./use-kuesioner-form";

const KuesionerFormTambah = lazy(() => import("./kuesioner-form-tambah"));
const KuesionerFormUbah = lazy(() => import("./kuesioner-form-ubah"));

/** State form dikelola halaman detail karena tombol Tambah/Batal/Simpan ada di header kartu. */
export type KuesionerTabProps = TabProps &
   Pick<KuesionerFormProps, "onPendingChange"> & {
      openForms: boolean;
      /** Id kuesioner pendaftaran yang diubah; kosong berarti tambah data. */
      detailID: string;
      onEdit: (id: string) => void;
      onCloseForms: () => void;
   };

export default function Kuesioner({ content, openForms, detailID, onEdit, onCloseForms, onPendingChange }: KuesionerTabProps) {
   const { id = "" } = useParams();

   const { results, total, isLoading } = useKuesioner(id);

   const { mutate } = useDeleteMutation({
      url: kuesionerPendaftaranEndpoint,
      refetchQuery: kuesionerRefetchQuery,
   });

   // `mutate` berganti referensi tiap render; dibungkus agar kolom tidak dibuat ulang.
   const mutateRef = useRef(mutate);
   useEffect(() => {
      mutateRef.current = mutate;
   });
   const onDelete = useCallback((rowId: string) => mutateRef.current(rowId), []);

   const jumlahWajib = useMemo(() => results.filter((item) => item.kuesioner_pmb?.wajib === iya_tidak.IYA).length, [results]);

   const columns = useMemo(
      () =>
         defineColumns<KuesionerPendaftaranRow>()([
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
                           aria-label={`Ubah kuesioner ${row.original.kuesioner_pmb?.kode ?? ""}`}
                        >
                           <Edit />
                        </Button>
                     }
                  />
               ),
               meta: { className: "w-24 text-center" },
            },
            {
               id: "pertanyaan",
               header: "pertanyaan",
               cell: ({ row }) => {
                  const kuesioner = row.original.kuesioner_pmb;
                  if (!kuesioner) return <span className="text-muted-foreground">-</span>;

                  return (
                     <div className="min-w-0">
                        <div className="font-medium">{kuesioner.pertanyaan}</div>
                        <div className="text-xs text-muted-foreground">{kuesioner.kode}</div>
                     </div>
                  );
               },
               meta: { className: "whitespace-normal" },
            },
            {
               id: "jenis_pertanyaan",
               header: "jenis",
               cell: ({ row }) => {
                  const jenis = row.original.kuesioner_pmb?.jenis_pertanyaan;
                  return jenis ? enumToLabel(jenis) : <span className="text-muted-foreground">-</span>;
               },
               meta: { className: "w-40" },
            },
            {
               id: "wajib",
               header: "wajib",
               cell: ({ row }) =>
                  row.original.kuesioner_pmb?.wajib === iya_tidak.IYA ? (
                     <Check className="mx-auto size-4 stroke-3 text-primary" aria-label="Ya" />
                  ) : (
                     <Minus className="mx-auto size-4 text-muted-foreground" aria-label="Tidak" />
                  ),
               meta: { className: "w-24 text-center" },
            },
         ]),
      [onDelete, onEdit],
   );

   if (openForms) {
      return (
         <div className="space-y-4">
            <RingkasanPeriode content={content} />
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_kuesioner_forms">
               {detailID ? (
                  <KuesionerFormUbah
                     idPeriodePendaftaran={id}
                     idKuesionerPendaftaran={detailID}
                     onSuccess={onCloseForms}
                     onPendingChange={onPendingChange}
                  />
               ) : (
                  <KuesionerFormTambah idPeriodePendaftaran={id} onSuccess={onCloseForms} onPendingChange={onPendingChange} />
               )}
            </BoneSuspense>
         </div>
      );
   }

   return (
      <Section title="Kuesioner" description="Kuesioner PMB yang diisi pendaftar pada periode ini.">
         <RingkasanPeriode content={content} />
         <p className="text-sm text-muted-foreground">
            {isLoading ? "Memuat kuesioner..." : `${total} kuesioner, ${jumlahWajib} di antaranya wajib dijawab.`}
         </p>
         <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_kuesioner_table">
            <div className="overflow-x-auto">
               <DataTable columns={columns} data={results} total={total} usePagination={false} getRowId={(row) => row.id} />
            </div>
         </Skeleton>
      </Section>
   );
}
