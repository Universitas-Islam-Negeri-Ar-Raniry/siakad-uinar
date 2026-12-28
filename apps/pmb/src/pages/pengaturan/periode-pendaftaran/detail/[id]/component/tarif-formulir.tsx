import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { defineColumns } from "@/lib/define-columns";
import { formatNumber, formatTanggalID } from "@/lib/utils";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { Edit } from "lucide-react";
import { lazy, useCallback, useEffect, useMemo, useRef } from "react";
import { useParams } from "react-router-dom";
import { tarifFormulirEndpoint, type TarifFormulirRow } from "../../../utils";
import { KodeNama, RingkasanPeriode, Section, type TabProps } from "./shared";
import { tarifFormulirRefetchQuery, useTarifFormulir } from "./use-tarif-formulir";
import type { TarifFormulirFormProps } from "./use-tarif-formulir-form";

const TarifFormulirFormTambah = lazy(() => import("./tarif-formulir-form-tambah"));
const TarifFormulirFormUbah = lazy(() => import("./tarif-formulir-form-ubah"));

/** State form dikelola halaman detail karena tombol Tambah/Batal/Simpan ada di header kartu. */
export type TarifFormulirTabProps = TabProps &
   Pick<TarifFormulirFormProps, "onPendingChange"> & {
      openForms: boolean;
      /** Id tarif formulir yang diubah; kosong berarti tambah data. */
      detailID: string;
      onEdit: (id: string) => void;
      onCloseForms: () => void;
   };

export default function TarifFormulir({ content, openForms, detailID, onEdit, onCloseForms, onPendingChange }: TarifFormulirTabProps) {
   const { id = "" } = useParams();

   const { results, total, isLoading } = useTarifFormulir(id);

   const { mutate } = useDeleteMutation({
      url: tarifFormulirEndpoint,
      refetchQuery: tarifFormulirRefetchQuery,
   });

   // `mutate` berganti referensi tiap render; dibungkus agar kolom tidak dibuat ulang.
   const mutateRef = useRef(mutate);
   useEffect(() => {
      mutateRef.current = mutate;
   });
   const onDelete = useCallback((rowId: string) => mutateRef.current(rowId), []);

   const columns = useMemo(
      () =>
         defineColumns<TarifFormulirRow>()([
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
                           aria-label={`Ubah tarif formulir ${row.original.jenis_program_periode_pendaftaran?.jenis_program?.nama ?? ""}`}
                        >
                           <Edit />
                        </Button>
                     }
                  />
               ),
               meta: { className: "w-24 text-center" },
            },
            {
               id: "jenis_program",
               header: "jenis program",
               cell: ({ row }) => <KodeNama value={row.original.jenis_program_periode_pendaftaran?.jenis_program ?? null} />,
               meta: { className: "whitespace-normal" },
            },
            {
               header: "nominal",
               accessorKey: "nominal",
               cell: ({ getValue }) => <span className="font-medium tabular-nums">Rp {formatNumber(getValue() as string | number)}</span>,
               meta: { className: "w-44 text-right" },
            },
            {
               header: "tanggal akhir",
               accessorKey: "tanggal_akhir",
               cell: ({ getValue }) => formatTanggalID(getValue() as string, "d MMMM yyyy"),
               meta: { className: "w-44 text-center" },
            },
         ]),
      [onDelete, onEdit],
   );

   if (openForms) {
      return (
         <div className="space-y-4">
            <RingkasanPeriode content={content} />
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_tarif_formulir_forms">
               {detailID ? (
                  <TarifFormulirFormUbah
                     idPeriodePendaftaran={id}
                     idTarifFormulir={detailID}
                     onSuccess={onCloseForms}
                     onPendingChange={onPendingChange}
                  />
               ) : (
                  <TarifFormulirFormTambah idPeriodePendaftaran={id} onSuccess={onCloseForms} onPendingChange={onPendingChange} />
               )}
            </BoneSuspense>
         </div>
      );
   }

   return (
      <Section title="Tarif Formulir" description="Biaya formulir pendaftaran tiap jenis program beserta batas akhir pembayarannya.">
         <RingkasanPeriode content={content} />
         <p className="text-sm text-muted-foreground">
            {isLoading ? "Memuat tarif formulir..." : `${total} tarif formulir terdaftar pada periode ini.`}
         </p>
         <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_tarif_formulir_table">
            <div className="overflow-x-auto">
               <DataTable columns={columns} data={results} total={total} usePagination={false} getRowId={(row) => row.id} />
            </div>
         </Skeleton>
      </Section>
   );
}
