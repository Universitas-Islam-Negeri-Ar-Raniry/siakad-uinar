import { DataTable } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { defineColumns } from "@/lib/define-columns";
import { iya_tidak } from "@/lib/types/iya_tidak";
import { enumToLabel } from "@/lib/utils";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { Check, Edit, Minus } from "lucide-react";
import { lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useFormOptions } from "../../../forms/use-form-options";
import { syaratPendaftaranEndpoint, type SyaratPendaftaranRow } from "../../../utils";
import { KodeNama, RingkasanPeriode, Section, type TabProps } from "./shared";
import { syaratPendaftaranRefetchQuery, useSyaratPendaftaran } from "./use-syarat-pendaftaran";
import type { SyaratPendaftaranFormProps } from "./use-syarat-pendaftaran-form";

const SyaratPendaftaranFormTambah = lazy(() => import("./syarat-pendaftaran-form-tambah"));
const SyaratPendaftaranFormUbah = lazy(() => import("./syarat-pendaftaran-form-ubah"));

/** State form dikelola halaman detail karena tombol Tambah/Batal/Simpan ada di header kartu. */
export type SyaratPendaftaranTabProps = TabProps &
   Pick<SyaratPendaftaranFormProps, "onPendingChange"> & {
      openForms: boolean;
      /** Id syarat pendaftaran yang diubah; kosong berarti tambah data. */
      detailID: string;
      onEdit: (id: string) => void;
      onCloseForms: () => void;
   };

export default function SyaratBerkas({ content, openForms, detailID, onEdit, onCloseForms, onPendingChange }: SyaratPendaftaranTabProps) {
   const { id = "" } = useParams();

   const { results, total, isLoading: isLoadingSyarat } = useSyaratPendaftaran(id);
   const { options, isLoading: isLoadingOptions } = useFormOptions();
   const isLoading = isLoadingSyarat || isLoadingOptions;

   // Satu tab per jenis syarat (termasuk yang belum punya syarat pada periode ini), berisi syaratnya.
   const groups = useMemo(
      () =>
         options.jenisSyaratSeleksi.map((item) => ({
            value: item.id,
            label: item.nama,
            rows: results.filter((row) => row.id_jenis_syarat_seleksi === item.id),
         })),
      [options.jenisSyaratSeleksi, results],
   );

   const [tabJenisSyarat, setTabJenisSyarat] = useState("");
   // Tab terpilih bisa hilang (mis. jenis syarat dihapus); kembali ke tab pertama.
   const activeTab = groups.some((group) => group.value === tabJenisSyarat) ? tabJenisSyarat : (groups[0]?.value ?? "");

   const jumlahWajib = useMemo(() => results.filter((item) => item.wajib === iya_tidak.IYA).length, [results]);

   const { mutate } = useDeleteMutation({
      url: syaratPendaftaranEndpoint,
      refetchQuery: syaratPendaftaranRefetchQuery,
   });

   // `mutate` berganti referensi tiap render; dibungkus agar kolom tidak dibuat ulang.
   const mutateRef = useRef(mutate);
   useEffect(() => {
      mutateRef.current = mutate;
   });
   const onDelete = useCallback((rowId: string) => mutateRef.current(rowId), []);

   const columns = useMemo(
      () =>
         defineColumns<SyaratPendaftaranRow>()([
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
                           aria-label={`Ubah syarat pendaftaran ${row.original.syarat_seleksi?.nama ?? ""}`}
                        >
                           <Edit />
                        </Button>
                     }
                  />
               ),
               meta: { className: "w-24 text-center" },
            },
            {
               id: "syarat_seleksi",
               header: "syarat seleksi",
               cell: ({ row }) => <KodeNama value={row.original.syarat_seleksi} />,
               meta: { className: "whitespace-normal" },
            },
            {
               id: "kelompok_syarat",
               header: "kelompok / tipe",
               cell: ({ row }) => {
                  const syarat = row.original.syarat_seleksi;

                  return (
                     <div className="min-w-0">
                        <div>{syarat?.kelompok_syarat?.nama ?? "-"}</div>
                        {syarat?.tipe_syarat ? (
                           <div className="text-xs text-muted-foreground">{enumToLabel(syarat.tipe_syarat)}</div>
                        ) : null}
                     </div>
                  );
               },
               meta: { className: "whitespace-normal" },
            },
            {
               id: "wajib",
               header: "wajib",
               cell: ({ row }) =>
                  row.original.wajib === iya_tidak.IYA ? (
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
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_syarat_pendaftaran_forms">
               {detailID ? (
                  <SyaratPendaftaranFormUbah
                     idPeriodePendaftaran={id}
                     idSyaratPendaftaran={detailID}
                     onSuccess={onCloseForms}
                     onPendingChange={onPendingChange}
                  />
               ) : (
                  <SyaratPendaftaranFormTambah idPeriodePendaftaran={id} onSuccess={onCloseForms} onPendingChange={onPendingChange} />
               )}
            </BoneSuspense>
         </div>
      );
   }

   return (
      <Section title="Syarat Pendaftaran" description="Syarat seleksi yang berlaku pada periode ini, dikelompokkan per jenis syarat.">
         <RingkasanPeriode content={content} />
         <p className="text-sm text-muted-foreground">
            {isLoading ? "Memuat syarat pendaftaran..." : `${total} syarat pendaftaran, ${jumlahWajib} di antaranya wajib.`}
         </p>
         <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_syarat_pendaftaran_table">
            {groups.length === 0 ? (
               <p className="text-sm text-muted-foreground">
                  Belum ada data jenis syarat. Tambahkan melalui menu referensi terlebih dahulu.
               </p>
            ) : (
               <Tabs value={activeTab} onValueChange={setTabJenisSyarat}>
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
