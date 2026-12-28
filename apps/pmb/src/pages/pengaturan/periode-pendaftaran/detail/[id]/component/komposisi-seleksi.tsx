import { DataTable, type DataTableGroupBy } from "@/components/data-table";
import DataTableAction from "@/components/data-table-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { defineColumns } from "@/lib/define-columns";
import { BoneSuspense, Skeleton } from "boneyard-js/react";
import { Edit } from "lucide-react";
import { lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { komposisiSeleksiPendaftaranEndpoint, type KomposisiSeleksiPendaftaranRow } from "../../../utils";
import { KodeNama, RingkasanPeriode, Section, type TabProps } from "./shared";
import { useJenisProgram } from "./use-jenis-program";
import { komposisiSeleksiRefetchQuery, useKomposisiSeleksi } from "./use-komposisi-seleksi";
import type { KomposisiSeleksiFormProps } from "./use-komposisi-seleksi-form";

const KomposisiSeleksiFormTambah = lazy(() => import("./komposisi-seleksi-form-tambah"));
const KomposisiSeleksiFormUbah = lazy(() => import("./komposisi-seleksi-form-ubah"));

/** State form dikelola halaman detail karena tombol Tambah/Batal/Simpan ada di header kartu. */
const compareKode = (a?: { kode: string } | null, b?: { kode: string } | null) =>
   (a?.kode ?? "").localeCompare(b?.kode ?? "", undefined, { numeric: true });

/** DataTable mengelompokkan baris berurutan, jadi baris diurutkan per jenis seleksi lalu komposisi seleksi. */
const sortByJenisSeleksi = (rows: KomposisiSeleksiPendaftaranRow[]) =>
   [...rows].sort(
      (a, b) =>
         compareKode(a.jenis_seleksi, b.jenis_seleksi) ||
         a.id_jenis_seleksi.localeCompare(b.id_jenis_seleksi) ||
         compareKode(a.komposisi_seleksi, b.komposisi_seleksi),
   );

const groupBy: DataTableGroupBy<KomposisiSeleksiPendaftaranRow> = {
   getKey: (row) => row.id_jenis_seleksi,
   renderHeader: (rows) => {
      const jenisSeleksi = rows[0]?.jenis_seleksi;
      return (
         <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground">{jenisSeleksi?.nama ?? "Tanpa jenis seleksi"}</span>
            {jenisSeleksi?.kode && <span className="font-mono text-xs text-muted-foreground">{jenisSeleksi.kode}</span>}
            <span className="text-xs text-muted-foreground">({rows.length} komposisi)</span>
         </div>
      );
   },
};

export type KomposisiSeleksiTabProps = TabProps &
   Pick<KomposisiSeleksiFormProps, "onPendingChange"> & {
      openForms: boolean;
      /** Id komposisi seleksi pendaftaran yang diubah; kosong berarti tambah data. */
      detailID: string;
      onEdit: (id: string) => void;
      onCloseForms: () => void;
   };

export default function KomposisiSeleksi({
   content,
   openForms,
   detailID,
   onEdit,
   onCloseForms,
   onPendingChange,
}: KomposisiSeleksiTabProps) {
   const { id = "" } = useParams();

   const { results, total, isLoading: isLoadingKomposisi } = useKomposisiSeleksi(id);
   const { results: jenisProgram, isLoading: isLoadingJenisProgram } = useJenisProgram(id);
   const isLoading = isLoadingKomposisi || isLoadingJenisProgram;

   // Satu tab per jenis program pada periode ini (termasuk yang belum punya komposisi), berisi komposisinya.
   const groups = useMemo(
      () =>
         jenisProgram.map((item) => ({
            value: item.id,
            label: item.jenis_program?.nama ?? item.id,
            rows: sortByJenisSeleksi(results.filter((row) => row.id_jenis_program_periode_pendaftaran === item.id)),
         })),
      [jenisProgram, results],
   );

   const [tabJenisProgram, setTabJenisProgram] = useState("");
   // Tab terpilih bisa hilang (mis. jenis program dihapus); kembali ke tab pertama.
   const activeTab = groups.some((group) => group.value === tabJenisProgram) ? tabJenisProgram : (groups[0]?.value ?? "");

   const { mutate } = useDeleteMutation({
      url: komposisiSeleksiPendaftaranEndpoint,
      refetchQuery: komposisiSeleksiRefetchQuery,
   });

   // `mutate` berganti referensi tiap render; dibungkus agar kolom tidak dibuat ulang.
   const mutateRef = useRef(mutate);
   useEffect(() => {
      mutateRef.current = mutate;
   });
   const onDelete = useCallback((rowId: string) => mutateRef.current(rowId), []);

   const columns = useMemo(
      () =>
         defineColumns<KomposisiSeleksiPendaftaranRow>()([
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
                           aria-label={`Ubah komposisi seleksi ${row.original.komposisi_seleksi?.nama ?? ""}`}
                        >
                           <Edit />
                        </Button>
                     }
                  />
               ),
               meta: { className: "w-24 text-center" },
            },
            {
               id: "komposisi_seleksi",
               header: "komposisi seleksi",
               cell: ({ row }) => <KodeNama value={row.original.komposisi_seleksi} />,
               meta: { className: "whitespace-normal" },
            },
         ]),
      [onDelete, onEdit],
   );

   if (openForms) {
      return (
         <div className="space-y-4">
            <RingkasanPeriode content={content} />
            <BoneSuspense name="pengaturan_periode_pendaftaran_detail_komposisi_seleksi_forms">
               {detailID ? (
                  <KomposisiSeleksiFormUbah
                     idPeriodePendaftaran={id}
                     idKomposisiSeleksi={detailID}
                     onSuccess={onCloseForms}
                     onPendingChange={onPendingChange}
                  />
               ) : (
                  <KomposisiSeleksiFormTambah idPeriodePendaftaran={id} onSuccess={onCloseForms} onPendingChange={onPendingChange} />
               )}
            </BoneSuspense>
         </div>
      );
   }

   return (
      <Section title="Komposisi Seleksi" description="Komposisi seleksi yang berlaku untuk tiap jenis program pada periode ini.">
         <RingkasanPeriode content={content} />
         <p className="text-sm text-muted-foreground">
            {isLoading ? "Memuat komposisi seleksi..." : `${total} komposisi seleksi terdaftar pada periode ini.`}
         </p>
         <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_komposisi_seleksi_table">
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
                           groupBy={groupBy}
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
