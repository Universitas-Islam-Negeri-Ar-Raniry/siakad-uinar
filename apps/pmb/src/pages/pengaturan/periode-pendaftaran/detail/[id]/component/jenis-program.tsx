import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { Button } from "@/components/ui/button";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { defineColumns } from "@/lib/define-columns";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { Edit } from "lucide-react";
import { lazy, useCallback, useEffect, useMemo, useRef } from "react";
import { useParams } from "react-router-dom";
import { jenisProgramEndpoint, type JenisProgramRow } from "../../../utils";
import { KodeNama, RingkasanPeriode, Section, type TabProps } from "./shared";
import { jenisProgramRefetchQuery, useJenisProgram } from "./use-jenis-program";
import type { JenisProgramFormProps } from "./use-jenis-program-form";

const JenisProgramFormTambah = lazy(() => import("./jenis-program-form-tambah"));
const JenisProgramFormUbah = lazy(() => import("./jenis-program-form-ubah"));

/** State form dikelola halaman detail karena tombol Tambah/Batal/Simpan ada di header kartu. */
export type JenisProgramTabProps = TabProps &
   Pick<JenisProgramFormProps, "onPendingChange"> & {
      openForms: boolean;
      /** Id jenis program periode yang diubah; kosong berarti tambah data. */
      detailID: string;
      onEdit: (id: string) => void;
      onCloseForms: () => void;
   };

export default function JenisProgram({ content, openForms, detailID, onEdit, onCloseForms, onPendingChange }: JenisProgramTabProps) {
   const { id = "" } = useParams();

   const { results, total, isLoading } = useJenisProgram(id);

   // Daftar jenis program ini juga tampil di detail periode, jadi keduanya dimuat ulang setelah hapus.
   const { mutate } = useDeleteMutation({
      url: jenisProgramEndpoint,
      refetchQuery: jenisProgramRefetchQuery(id),
   });

   // `mutate` berganti referensi tiap render; dibungkus agar kolom tidak dibuat ulang.
   const mutateRef = useRef(mutate);
   useEffect(() => {
      mutateRef.current = mutate;
   });
   const onDelete = useCallback((rowId: string) => mutateRef.current(rowId), []);

   const columns = useMemo(
      () =>
         defineColumns<JenisProgramRow>()([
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
                           aria-label={`Ubah jenis program ${row.original.jenis_program?.nama ?? ""}`}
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
               cell: ({ row }) => <KodeNama value={row.original.jenis_program} />,
               meta: { className: "whitespace-normal" },
            },
            {
               header: "jumlah pilihan",
               accessorKey: "jumlah_pilihan",
               cell: ({ getValue }) => <span className="tabular-nums">{String(getValue() ?? "-")}</span>,
               meta: { className: "w-36 text-center" },
            },
            {
               header: "pilihan wajib",
               accessorKey: "jumlah_pilihan_wajib",
               cell: ({ getValue }) => <span className="tabular-nums">{String(getValue() ?? "-")}</span>,
               meta: { className: "w-36 text-center" },
            },
         ]),
      [onDelete, onEdit],
   );

   if (openForms) {
      return (
         <div className="space-y-4">
            <RingkasanPeriode content={content} />
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_jenis_program_forms">
               {detailID ? (
                  <JenisProgramFormUbah
                     idPeriodePendaftaran={id}
                     idJenisProgramPeriode={detailID}
                     onSuccess={onCloseForms}
                     onPendingChange={onPendingChange}
                  />
               ) : (
                  <JenisProgramFormTambah idPeriodePendaftaran={id} onSuccess={onCloseForms} onPendingChange={onPendingChange} />
               )}
            </BoneSuspense>
         </div>
      );
   }

   return (
      <Section title="Jenis Program" description="Jenis program yang dapat dipilih pendaftar beserta jumlah pilihannya.">
         <RingkasanPeriode content={content} />
         <p className="text-sm text-muted-foreground">
            {isLoading ? "Memuat jenis program..." : `${total} jenis program terdaftar pada periode ini.`}
         </p>
         <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_jenis_program_table">
            <div className="overflow-x-auto">
               <DataTable columns={columns} data={results} total={total} usePagination={false} getRowId={(row) => row.id} />
            </div>
         </Skeleton>
      </Section>
   );
}
