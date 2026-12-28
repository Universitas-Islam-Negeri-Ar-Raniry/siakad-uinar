import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { FieldDescription, FieldLegend, FieldSet } from "@/components/ui/field";
import { Item, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { defineColumns } from "@/lib/define-columns";
import { status_lulus_pendaftar } from "@/lib/types/status_lulus_pendaftar";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { Edit, School, TriangleAlert } from "lucide-react";
import { lazy, useCallback, useEffect, useMemo, useRef } from "react";
import { pilihanProgramStudiEndpoint, type PendaftarDetail } from "../../../utils";
import type { PilihanProgramStudiFormProps } from "./pilihan-program-studi-form";
import {
   batasPilihan,
   labelProgramStudi,
   pilihanProgramStudiRefetchQuery,
   usePilihanProgramStudi,
   type PilihanProgramStudiRow,
} from "./use-pilihan-program-studi";

const PilihanProgramStudiForm = lazy(() => import("./pilihan-program-studi-form"));

/** State form dikelola halaman detail karena tombol Tambah/Batal/Simpan ada di header kartu. */
export type PilihanProgramStudiTabProps = Pick<PilihanProgramStudiFormProps, "onPendingChange"> & {
   content?: PendaftarDetail;
   openForms: boolean;
   /** Id pilihan yang diubah; kosong berarti tambah data. */
   detailID: string;
   onEdit: (id: string) => void;
   onCloseForms: () => void;
   /** Hanya tampilan (tab Ringkasan): tombol ubah/hapus disembunyikan. */
   readOnly?: boolean;
};

const Kosong = () => <span className="text-muted-foreground">-</span>;

function StatusLulus({ value }: { value: PilihanProgramStudiRow["status_lulus"] }) {
   if (value === status_lulus_pendaftar.DITERIMA) return <Badge>Diterima</Badge>;
   if (value === status_lulus_pendaftar.DITOLAK) return <Badge variant="destructive">Ditolak</Badge>;

   return <Badge variant="outline">Belum ditentukan</Badge>;
}

export default function PilihanProgramStudi({
   content,
   openForms,
   detailID,
   onEdit,
   onCloseForms,
   onPendingChange,
   readOnly = false,
}: PilihanProgramStudiTabProps) {
   const { results, total, isLoading } = usePilihanProgramStudi(content?.id ?? "");
   const { maksimal, wajib } = batasPilihan(content?.jenis_program_periode_pendaftaran);
   // Backend menolak hapus bila sisa pilihan kurang dari jumlah wajib; tombol hapus disembunyikan.
   const bisaHapus = total > wajib;

   const { mutate } = useDeleteMutation({
      url: pilihanProgramStudiEndpoint,
      refetchQuery: pilihanProgramStudiRefetchQuery(results.map((item) => item.id)),
   });

   // `mutate` berganti referensi tiap render; dibungkus agar kolom tidak dibuat ulang.
   const mutateRef = useRef(mutate);
   useEffect(() => {
      mutateRef.current = mutate;
   });
   const onDelete = useCallback((rowId: string) => mutateRef.current(rowId), []);

   const columns = useMemo(
      () =>
         defineColumns<PilihanProgramStudiRow>()([
            {
               header: "aksi",
               accessorKey: "id",
               cell: ({ row }) => (
                  <DataTableAction
                     id={row.original.id}
                     onDelete={onDelete}
                     useDetail={false}
                     useDelete={bisaHapus}
                     customEditButton={
                        <Button
                           className="h-6"
                           variant="outline"
                           onClick={() => onEdit(row.original.id)}
                           aria-label={`Ubah pilihan ke-${row.original.pilihan_ke}`}
                        >
                           <Edit />
                        </Button>
                     }
                  />
               ),
               meta: { className: "w-24 text-center" },
            },
            {
               id: "pilihan_ke",
               header: "pilihan",
               cell: ({ row }) => (
                  <Badge variant="secondary" className="tabular-nums">
                     Ke-{Number(row.original.pilihan_ke)}
                  </Badge>
               ),
               meta: { className: "w-24 text-center" },
            },
            {
               id: "kode",
               header: "kode",
               cell: ({ row }) =>
                  row.original.program_studi?.kode ? (
                     <span className="font-mono tabular-nums">{row.original.program_studi.kode}</span>
                  ) : (
                     <Kosong />
                  ),
               meta: { className: "w-24 text-center" },
            },
            {
               id: "program_studi",
               header: "program studi",
               cell: ({ row }) =>
                  row.original.program_studi ? (
                     <span className="font-medium">{labelProgramStudi(row.original.program_studi)}</span>
                  ) : (
                     <Kosong />
                  ),
               meta: { className: "whitespace-normal" },
            },
            {
               id: "nilai",
               header: "nilai",
               cell: ({ row }) => (row.original.nilai == null ? <Kosong /> : <span className="tabular-nums">{row.original.nilai}</span>),
               meta: { className: "w-24 text-right" },
            },
            {
               id: "status_lulus",
               header: "status",
               cell: ({ row }) => <StatusLulus value={row.original.status_lulus} />,
               meta: { className: "w-36 text-center" },
            },
         ]),
      [onDelete, onEdit, bisaHapus],
   );
   const kolom = readOnly ? columns.slice(1) : columns;

   if (openForms) {
      return (
         <BoneSuspense name="pendaftar_detail_pilihan_program_studi_forms">
            <PilihanProgramStudiForm content={content} idPilihan={detailID} onSuccess={onCloseForms} onPendingChange={onPendingChange} />
         </BoneSuspense>
      );
   }

   return (
      <FieldSet>
         <div className="space-y-1">
            <FieldLegend>Pilihan Program Studi</FieldLegend>
            <FieldDescription>
               Program studi yang dipilih pendaftar, diurutkan dari pilihan pertama. Jenis program ini mewajibkan minimal {wajib} dan
               maksimal {maksimal} pilihan.
            </FieldDescription>
         </div>
         {!isLoading && total < wajib && (
            <Item variant="outline" role="status">
               <ItemMedia variant="icon">
                  <TriangleAlert />
               </ItemMedia>
               <ItemContent>
                  <ItemTitle>Pilihan program studi belum lengkap</ItemTitle>
                  <ItemDescription>
                     Baru {total} dari {wajib} pilihan wajib terisi. Tambahkan {wajib - total} pilihan lagi.
                  </ItemDescription>
               </ItemContent>
            </Item>
         )}
         <Skeleton loading={isLoading} name="pendaftar_detail_pilihan_program_studi_table">
            {total === 0 ? (
               <Empty className="border border-dashed">
                  <EmptyHeader>
                     <EmptyMedia variant="icon">
                        <School />
                     </EmptyMedia>
                     <EmptyTitle>Belum ada pilihan program studi</EmptyTitle>
                     {!readOnly && <EmptyDescription>Tambahkan pilihan melalui tombol Tambah Pilihan Program Studi.</EmptyDescription>}
                  </EmptyHeader>
               </Empty>
            ) : (
               <div className="overflow-x-auto">
                  <DataTable columns={kolom} data={results} total={total} usePagination={false} getRowId={(row) => row.id} />
               </div>
            )}
         </Skeleton>
      </FieldSet>
   );
}
