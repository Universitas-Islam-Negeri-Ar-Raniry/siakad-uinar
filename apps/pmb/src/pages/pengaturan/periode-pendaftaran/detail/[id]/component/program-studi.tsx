import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { defineColumns } from "@/lib/define-columns";
import { formatNumber } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { Edit } from "lucide-react";
import { lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { programStudiEndpoint, type ProgramStudiPendaftaranRow } from "../../../utils";
import { RingkasanPeriode, Section, type TabProps } from "./shared";
import { useJenisProgram } from "./use-jenis-program";
import { programStudiRefetchQuery, useProgramStudi } from "./use-program-studi";
import type { ProgramStudiFormProps } from "./use-program-studi-form";

const ProgramStudiFormTambah = lazy(() => import("./program-studi-form-tambah"));
const ProgramStudiFormUbah = lazy(() => import("./program-studi-form-ubah"));

/** State form dikelola halaman detail karena tombol Tambah/Batal/Simpan ada di header kartu. */
export type ProgramStudiTabProps = TabProps &
   Pick<ProgramStudiFormProps, "onPendingChange"> & {
      openForms: boolean;
      /** Id program studi pendaftaran yang diubah; kosong berarti tambah data. */
      detailID: string;
      onEdit: (id: string) => void;
      onCloseForms: () => void;
   };

/** Prefix NIM diikuti `*` sebanyak jumlah digit nomor urut, mis. prefix 261008 + 3 digit menjadi `261008***`. */
const formatNim = ({ prefix_nim, jumlah_urut_nim }: ProgramStudiPendaftaranRow) => {
   if (prefix_nim == null || prefix_nim === "") return <span className="text-muted-foreground">-</span>;

   const jumlah = Math.max(0, Math.trunc(Number(jumlah_urut_nim) || 0));

   return (
      <span className="font-mono tabular-nums">
         {String(prefix_nim)}
         <span className="text-muted-foreground">{"*".repeat(jumlah)}</span>
      </span>
   );
};

export default function ProgramStudi({ content, openForms, detailID, onEdit, onCloseForms, onPendingChange }: ProgramStudiTabProps) {
   const { id = "" } = useParams();

   const { results, total, isLoading: isLoadingProgramStudi } = useProgramStudi(id);
   const { results: jenisProgram, isLoading: isLoadingJenisProgram } = useJenisProgram(id);
   const isLoading = isLoadingProgramStudi || isLoadingJenisProgram;

   // Satu tab per jenis program pada periode ini (termasuk yang belum punya prodi), berisi prodinya.
   const groups = useMemo(
      () =>
         jenisProgram.map((item) => ({
            value: item.id,
            label: item.jenis_program?.nama ?? item.id,
            rows: results.filter((row) => row.id_jenis_program_periode_pendaftaran === item.id),
         })),
      [jenisProgram, results],
   );

   const [tabJenisProgram, setTabJenisProgram] = useState("");
   // Tab terpilih bisa hilang (mis. jenis program dihapus); kembali ke tab pertama.
   const activeTab = groups.some((group) => group.value === tabJenisProgram) ? tabJenisProgram : (groups[0]?.value ?? "");

   const { mutate } = useDeleteMutation({
      url: programStudiEndpoint,
      refetchQuery: programStudiRefetchQuery,
   });

   // `mutate` berganti referensi tiap render; dibungkus agar kolom tidak dibuat ulang.
   const mutateRef = useRef(mutate);
   useEffect(() => {
      mutateRef.current = mutate;
   });
   const onDelete = useCallback((rowId: string) => mutateRef.current(rowId), []);

   const columns = useMemo(
      () =>
         defineColumns<ProgramStudiPendaftaranRow>()([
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
                           aria-label={`Ubah program studi ${row.original.program_studi?.nama ?? ""}`}
                        >
                           <Edit />
                        </Button>
                     }
                  />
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
                     <span className="text-muted-foreground">-</span>
                  ),
               meta: { className: "w-24 text-center" },
            },
            {
               id: "program_studi",
               header: "program studi",
               // Format "jenjang - nama", mis. "S1 - Aqidah dan Filsafat Islam".
               cell: ({ row }) => {
                  const programStudi = row.original.program_studi;
                  if (!programStudi) return <span className="text-muted-foreground">-</span>;

                  const jenjang = programStudi.tingkat_pend?.jenjang;
                  return <span className="font-medium">{jenjang ? `${jenjang} - ${programStudi.nama}` : programStudi.nama}</span>;
               },
               meta: { className: "whitespace-normal" },
            },
            {
               id: "format_nim",
               header: "format nim",
               cell: ({ row }) => formatNim(row.original),
               meta: { className: "w-40 text-center" },
            },
            {
               header: "kuota",
               accessorKey: "kuota",
               cell: ({ getValue }) => {
                  const value = getValue() as string | number | null;
                  return value == null ? (
                     <span className="text-muted-foreground">Tanpa batas</span>
                  ) : (
                     <span className="tabular-nums">{formatNumber(value)}</span>
                  );
               },
               meta: { className: "w-32 text-right" },
            },
         ]),
      [onDelete, onEdit],
   );

   if (openForms) {
      return (
         <div className="space-y-4">
            <RingkasanPeriode content={content} />
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_program_studi_forms">
               {detailID ? (
                  <ProgramStudiFormUbah
                     idPeriodePendaftaran={id}
                     idProgramStudi={detailID}
                     onSuccess={onCloseForms}
                     onPendingChange={onPendingChange}
                  />
               ) : (
                  <ProgramStudiFormTambah idPeriodePendaftaran={id} onSuccess={onCloseForms} onPendingChange={onPendingChange} />
               )}
            </BoneSuspense>
         </div>
      );
   }

   return (
      <Section
         title="Program Studi"
         description="Program studi yang dibuka untuk tiap jenis program pada periode ini beserta kuota dan format NIM."
      >
         <RingkasanPeriode content={content} />
         <p className="text-sm text-muted-foreground">
            {isLoading ? "Memuat program studi..." : `${total} program studi terdaftar pada periode ini.`}
         </p>
         <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_program_studi_table">
            {groups.length === 0 ? (
               <p className="text-sm text-muted-foreground">
                  Belum ada jenis program pada periode ini. Tambahkan jenis program terlebih dahulu.
               </p>
            ) : (
               <Tabs value={activeTab} onValueChange={setTabJenisProgram}>
                  <TabsList className="h-auto flex-wrap">
                     {groups.map((group) => (
                        <TabsTrigger key={group.value} value={group.value}>
                           {group.label}
                           <Badge variant="secondary" className="tabular-nums">
                              {group.rows.length}
                           </Badge>
                        </TabsTrigger>
                     ))}
                  </TabsList>
                  {groups.map((group) => (
                     <TabsContent key={group.value} value={group.value} className="overflow-x-auto">
                        <DataTable
                           columns={columns}
                           data={group.rows}
                           total={group.rows.length}
                           usePagination={false}
                           getRowId={(row) => row.id}
                        />
                     </TabsContent>
                  ))}
               </Tabs>
            )}
         </Skeleton>
      </Section>
   );
}
