import { DataTable } from "@/components/data-table";
import { DetailSection } from "@/components/section-panel";
import { StatusKrsBadge } from "@/components/status-krs-badge";
import { StatusMatakuliahKurikulumBadge } from "@/components/status-matakuliah-kurikulum-badge";
import {
   AlertDialog,
   AlertDialogAction,
   AlertDialogCancel,
   AlertDialogContent,
   AlertDialogDescription,
   AlertDialogFooter,
   AlertDialogHeader,
   AlertDialogTitle,
   AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { gooeyToast } from "@/components/ui/goey-toaster";
import { Input } from "@/components/ui/input";
import { TableCell, TableRow } from "@/components/ui/table";
import { queryClient } from "@/hooks/queryClient";
import { useDeleteMutation } from "@/hooks/use-delete-mutation";
import { useGetQuery } from "@/hooks/use-get-query";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { usePostMutation } from "@/hooks/use-post-mutation";
import { usePutMutation } from "@/hooks/use-put-mutation";
import { defineColumns } from "@/lib/define-columns";
import { cn } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { LayoutList, ListChecks, Lock, Plus, Search, Send, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import {
   endpoint,
   endpointDaftarKelas,
   formatJadwal,
   formatRuang,
   getErrorMessage,
   type KelasTerambil,
   type KelasTersedia,
   type PengisianKrs,
} from "./utils";

const refetchKrs = async () => {
   await Promise.all([
      queryClient.invalidateQueries({ queryKey: [endpoint], exact: false }),
      queryClient.invalidateQueries({ queryKey: [endpointDaftarKelas], exact: false }),
   ]);
};

function Ringkasan({ label, value, className }: { label: string; value: string | number; className?: string }) {
   return (
      <div className="rounded-lg border p-3">
         <div className="text-muted-foreground text-xs">{label}</div>
         <div className={cn("text-lg font-semibold tabular-nums", className)}>{value}</div>
      </div>
   );
}

// ---------------------------------------------------------------------------
// KRS yang sudah dipilih
// ---------------------------------------------------------------------------

const columnsTerambil = (bisaDiubah: boolean, onDelete: (id: number) => void) =>
   defineColumns<KelasTerambil>()([
      {
         header: "no",
         meta: { className: "text-center w-16" },
         cell: ({ row }) => row.index + 1,
      },
      {
         header: "mata kuliah",
         cell: ({ row }) => {
            const { matakuliah, nama_kelas } = row.original;

            return (
               <div>
                  <div className="font-medium">{matakuliah.nama}</div>
                  <div className="text-muted-foreground text-sm">
                     {matakuliah.kode} · Kelas {nama_kelas}
                  </div>
               </div>
            );
         },
      },
      {
         header: "smt",
         accessorKey: "semester",
         meta: { className: "text-center", tooltip: "Semester" },
      },
      {
         header: "sks",
         accessorKey: "matakuliah.sks",
         meta: { className: "text-center" },
      },
      {
         header: "jadwal",
         cell: ({ row }) => (
            <div>
               <div>{formatJadwal(row.original.jadwal)}</div>
               <div className="text-muted-foreground text-sm">{formatRuang(row.original.jadwal)}</div>
            </div>
         ),
      },
      ...(bisaDiubah
         ? [
              {
                 header: "aksi",
                 meta: { className: "text-center w-20" },
                 cell: ({ row }: { row: { original: KelasTerambil } }) => (
                    <AlertDialog>
                       <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon-sm" aria-label={`Hapus ${row.original.matakuliah.nama}`}>
                             <Trash2 className="text-destructive" />
                          </Button>
                       </AlertDialogTrigger>
                       <AlertDialogContent>
                          <AlertDialogHeader>
                             <AlertDialogTitle>Hapus kelas dari KRS?</AlertDialogTitle>
                             <AlertDialogDescription>
                                {row.original.matakuliah.nama} (kelas {row.original.nama_kelas}) akan dihapus dari KRS Anda. Kursi Anda di
                                kelas ini akan dilepas dan bisa diambil mahasiswa lain.
                             </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                             <AlertDialogCancel>Batal</AlertDialogCancel>
                             <AlertDialogAction onClick={() => onDelete(row.original.id)}>Hapus</AlertDialogAction>
                          </AlertDialogFooter>
                       </AlertDialogContent>
                    </AlertDialog>
                 ),
              },
           ]
         : []),
   ]);

// ---------------------------------------------------------------------------
// Daftar kelas yang bisa dipilih
// ---------------------------------------------------------------------------

function PilihKelas({ sisaSks }: { sisaSks: number }) {
   const [selected, setSelected] = useState<string[]>([]);
   const [keyword, setKeyword] = useState("");

   const { results, isLoading } = useGetQuery<KelasTersedia>({
      endpoint: endpointDaftarKelas,
      usePagination: false,
   });

   const { mutateAsync, isPending } = usePostMutation<{ id_kelas_kuliah: string[] }>(endpoint);

   const kelasDipilih = results.filter((item) => selected.includes(item.id));
   const sksDipilih = kelasDipilih.reduce((total, item) => total + Number(item.matakuliah.sks || 0), 0);
   const melebihiSks = sksDipilih > sisaSks;
   const kodeDipilih = new Set(kelasDipilih.map((item) => item.matakuliah.kode));

   const data = useMemo(() => {
      const cari = keyword.trim().toLowerCase();
      if (!cari) return results;

      return results.filter((item) =>
         `${item.matakuliah.kode} ${item.matakuliah.nama} ${item.dosen.join(" ")}`.toLowerCase().includes(cari),
      );
   }, [results, keyword]);

   const toggle = (item: KelasTersedia, checked: boolean) =>
      setSelected((prev) => (checked ? [...prev, item.id] : prev.filter((idKelas) => idKelas !== item.id)));

   const columns = defineColumns<KelasTersedia>()([
      {
         header: "pilih",
         meta: { className: "text-center w-16" },
         cell: ({ row }) => {
            const item = row.original;
            const isChecked = selected.includes(item.id);
            // Satu mata kuliah hanya boleh satu kelas.
            const isDisabled = !isChecked && kodeDipilih.has(item.matakuliah.kode);

            return (
               <Checkbox
                  checked={isChecked}
                  disabled={isDisabled}
                  onCheckedChange={(checked) => toggle(item, checked === true)}
                  aria-label={`Pilih ${item.matakuliah.nama} kelas ${item.nama_kelas}`}
               />
            );
         },
      },
      {
         header: "mata kuliah",
         cell: ({ row }) => {
            const { matakuliah, nama_kelas, status_matakuliah } = row.original;

            return (
               <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                     <span className="font-medium">{matakuliah.nama}</span>
                     <StatusMatakuliahKurikulumBadge status={status_matakuliah} />
                  </div>
                  <div className="text-muted-foreground text-sm">
                     {matakuliah.kode} · Kelas {nama_kelas}
                  </div>
               </div>
            );
         },
      },
      {
         header: "smt",
         accessorKey: "semester",
         meta: { className: "text-center", tooltip: "Semester" },
      },
      {
         header: "sks",
         accessorKey: "matakuliah.sks",
         meta: { className: "text-center" },
      },
      {
         header: "jadwal",
         cell: ({ row }) => (
            <div>
               <div>{formatJadwal(row.original.jadwal)}</div>
               <div className="text-muted-foreground text-sm">{formatRuang(row.original.jadwal)}</div>
            </div>
         ),
      },
      {
         header: "dosen",
         cell: ({ row }) => (row.original.dosen.length > 0 ? row.original.dosen.join(", ") : "-"),
      },
      {
         header: "kuota",
         meta: { className: "text-center" },
         cell: ({ row }) => {
            const { sisa_kapasitas, kapasitas } = row.original;

            return (
               <span className={cn("tabular-nums", sisa_kapasitas <= 5 && "text-amber-600 font-medium")}>
                  {sisa_kapasitas}/{kapasitas}
               </span>
            );
         },
      },
   ]);

   const handleTambah = () => {
      const simpan = mutateAsync({ id_kelas_kuliah: selected }).then(async (response: { message?: string }) => {
         setSelected([]);
         await refetchKrs();
         return response;
      });

      gooeyToast.promise(simpan, {
         loading: "Menyimpan kelas...",
         success: (response: { message?: string }) => response.message ?? "Kelas berhasil ditambahkan.",
         error: (error: unknown) => getErrorMessage(error),
         timing: { displayDuration: 4000 },
      });

      // Error ditampilkan lewat toast; daftar dimuat ulang agar kuota terbaru terlihat.
      simpan.catch(() => refetchKrs());
   };

   return (
      <Card>
         <CardHeader>
            <CardTitle>Pilih Kelas</CardTitle>
            <CardDescription>Kelas yang sudah penuh dan mata kuliah yang sudah ada di KRS Anda tidak ditampilkan.</CardDescription>
         </CardHeader>
         <CardContent className="space-y-4">
            <DetailSection icon={LayoutList} title="Kelas Tersedia" description={`${data.length} kelas dapat dipilih.`}>
               <div className="relative">
                  <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                  <Input
                     value={keyword}
                     onChange={(event) => setKeyword(event.target.value)}
                     placeholder="Cari kode, nama mata kuliah, atau dosen"
                     className="pl-9"
                  />
               </div>
               <Skeleton loading={isLoading} name="data_table">
                  <DataTable showTotal={false} data={data} columns={columns} usePagination={false} />
               </Skeleton>
            </DetailSection>
            <div className="bg-muted/40 sticky bottom-0 flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3">
               <div className="text-sm">
                  <span className="font-medium">{selected.length} kelas dipilih</span>
                  <span className={cn("text-muted-foreground", melebihiSks && "text-destructive font-medium")}>
                     {" "}
                     · {sksDipilih} SKS dari sisa {sisaSks} SKS
                  </span>
                  {melebihiSks && <div className="text-destructive text-xs">Pilihan melebihi sisa SKS Anda.</div>}
               </div>
               <Button onClick={handleTambah} disabled={selected.length === 0 || melebihiSks || isPending}>
                  <Plus /> Tambahkan ke KRS
               </Button>
            </div>
         </CardContent>
      </Card>
   );
}

// ---------------------------------------------------------------------------
// Halaman
// ---------------------------------------------------------------------------

export default function Index() {
   const { content, isLoading } = useGetQueryDetail<PengisianKrs>({ endpoint, forceEnable: true });

   const { mutateAsync: ajukan, isPending: isPendingAjukan } = usePutMutation<Record<string, never>>(`${endpoint}/ajukan`);

   const hapus = useDeleteMutation({
      url: endpoint,
      refetchQuery: [[endpoint], [endpointDaftarKelas]],
   });

   const kelas = content.kelas ?? [];
   const bisaDiubah = content.bisa_diubah === true;
   const sisaSks = content.sisa_sks ?? 0;

   const columns = useMemo(() => columnsTerambil(bisaDiubah, (idKrsDetail) => hapus.mutate(idKrsDetail)), [bisaDiubah, hapus]);

   const handleAjukan = () => {
      const kirim = ajukan({}).then(async (response: { message?: string }) => {
         await refetchKrs();
         return response;
      });

      gooeyToast.promise(kirim, {
         loading: "Mengajukan KRS...",
         success: (response: { message?: string }) => response.message ?? "KRS berhasil diajukan.",
         error: (error: unknown) => getErrorMessage(error),
         timing: { displayDuration: 4000 },
      });
   };

   return (
      <Skeleton loading={isLoading && !content.periode} name="pengisian_krs">
         <div className="space-y-4">
            <Card>
               <CardHeader>
                  <CardTitle className="flex flex-wrap items-center gap-2">
                     Pengisian KRS
                     <StatusKrsBadge status={content.krs?.status} />
                  </CardTitle>
                  <CardDescription>
                     {content.periode ? `Periode ${content.periode.nama}` : "Tidak ada periode akademik yang aktif"}
                     {content.status_semester?.semester && ` · Semester ${Number(content.status_semester.semester)}`}
                  </CardDescription>
                  {bisaDiubah && (
                     <CardAction>
                        <AlertDialog>
                           <AlertDialogTrigger asChild>
                              <Button disabled={kelas.length === 0 || isPendingAjukan}>
                                 <Send /> Ajukan KRS
                              </Button>
                           </AlertDialogTrigger>
                           <AlertDialogContent>
                              <AlertDialogHeader>
                                 <AlertDialogTitle>Ajukan KRS sekarang?</AlertDialogTitle>
                                 <AlertDialogDescription>
                                    Anda akan mengajukan {kelas.length} mata kuliah ({content.total_sks ?? 0} SKS) untuk disetujui
                                    program studi. Setelah diajukan, KRS <strong>tidak dapat diubah lagi</strong>.
                                 </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                 <AlertDialogCancel>Periksa lagi</AlertDialogCancel>
                                 <AlertDialogAction onClick={handleAjukan}>Ajukan</AlertDialogAction>
                              </AlertDialogFooter>
                           </AlertDialogContent>
                        </AlertDialog>
                     </CardAction>
                  )}
               </CardHeader>
               <CardContent className="space-y-4">
                  {content.alasan && (
                     <div className="bg-muted/40 flex items-start gap-2 rounded-lg border p-3 text-sm">
                        <Lock className="text-muted-foreground mt-0.5 size-4 shrink-0" />
                        <span>{content.alasan}</span>
                     </div>
                  )}
                  {content.krs?.status === "DRAFT" && content.krs.catatan && (
                     <div className="space-y-1 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                        <p className="font-medium">KRS Anda dikembalikan oleh program studi</p>
                        <p className="whitespace-pre-line wrap-anywhere">{content.krs.catatan}</p>
                        <p>Perbaiki KRS sesuai catatan ini, lalu ajukan kembali.</p>
                     </div>
                  )}
                  <div className="grid grid-cols-3 gap-3">
                     <Ringkasan label="Batas SKS" value={content.batas_sks ?? 0} />
                     <Ringkasan label="SKS Diambil" value={content.total_sks ?? 0} />
                     <Ringkasan label="Sisa SKS" value={sisaSks} className={cn(sisaSks === 0 && "text-muted-foreground")} />
                  </div>
                  {kelas.length > 0 ? (
                     <DetailSection
                        icon={ListChecks}
                        title="Kelas di KRS"
                        description={`${kelas.length} kelas · ${content.total_sks ?? 0} SKS.`}
                     >
                        <DataTable
                           showTotal={false}
                           data={kelas}
                           columns={columns}
                           usePagination={false}
                           useTableFooter={true}
                           tableFooterNode={
                              <TableRow>
                                 <TableCell className="h-8 p-2 text-center font-medium" colSpan={3}>
                                    Total SKS
                                 </TableCell>
                                 <TableCell className="h-8 p-2 text-center font-medium">{content.total_sks ?? 0}</TableCell>
                                 <TableCell className="h-8 p-2" colSpan={bisaDiubah ? 2 : 1} />
                              </TableRow>
                           }
                        />
                     </DetailSection>
                  ) : (
                     <div className="text-muted-foreground rounded-lg border border-dashed p-3 text-sm">
                        Belum ada kelas di KRS Anda.{bisaDiubah && " Pilih kelas dari daftar di bawah."}
                     </div>
                  )}
                  {content.krs?.status === "PENGAJUAN" && <Badge variant="outline">Menunggu persetujuan program studi</Badge>}
               </CardContent>
            </Card>
            {bisaDiubah && <PilihKelas sisaSks={sisaSks} />}
         </div>
      </Skeleton>
   );
}
