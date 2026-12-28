import Combobox from "@/components/forms/combobox";
import {
   AlertDialog,
   AlertDialogAction,
   AlertDialogCancel,
   AlertDialogContent,
   AlertDialogDescription,
   AlertDialogFooter,
   AlertDialogHeader,
   AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useApiQuery } from "@/hooks/use-api-query";
import { formatTanggalID } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, CircleCheck, Download, FileSpreadsheet, Search, Trash2, TriangleAlert, Upload, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Section, type TabProps } from "./shared";
import {
   hapusPesertaNasional,
   imporPesertaNasional,
   muatUlangPesertaNasional,
   pesertaNasionalEndpoint,
   unduhTemplatPesertaNasional,
   type GalatApi,
   type GalatImpor,
   type PesertaNasional,
   type StatusKlaim,
} from "./use-peserta-nasional";

const SEMUA = "semua";
const LIMIT = 25;

function ukuranBerkas(byte: number) {
   return byte < 1024 * 1024 ? `${Math.max(1, Math.round(byte / 1024))} KB` : `${(byte / (1024 * 1024)).toFixed(1)} MB`;
}

function GalatTabel({ galat }: Readonly<{ galat: GalatImpor[] }>) {
   return (
      <div className="overflow-x-auto rounded-lg border border-destructive/40">
         <Table>
            <TableHeader>
               <TableRow>
                  <TableHead className="w-20">Baris</TableHead>
                  <TableHead>Masalah</TableHead>
               </TableRow>
            </TableHeader>
            <TableBody>
               {galat.map((g, i) => (
                  <TableRow key={`${g.baris}-${i}`}>
                     <TableCell className="tabular-nums">{g.baris}</TableCell>
                     <TableCell>{g.pesan}</TableCell>
                  </TableRow>
               ))}
            </TableBody>
         </Table>
      </div>
   );
}

function ImporPesertaNasional({ idJenisProgram }: Readonly<{ idJenisProgram: string }>) {
   const inputRef = useRef<HTMLInputElement>(null);
   const [file, setFile] = useState<File | null>(null);
   const [pratinjau, setPratinjau] = useState<{ jumlah: number; galat: GalatImpor[] } | null>(null);
   const [pesanGalat, setPesanGalat] = useState<string | null>(null);
   const [sibuk, setSibuk] = useState<"templat" | "pratinjau" | "simpan" | null>(null);

   const reset = () => {
      setFile(null);
      setPratinjau(null);
      setPesanGalat(null);
      if (inputRef.current) inputRef.current.value = "";
   };

   const unduh = async () => {
      setSibuk("templat");
      try {
         await unduhTemplatPesertaNasional(idJenisProgram);
      } catch (err) {
         toast.error(err instanceof Error ? err.message : "Templat gagal diunduh.");
      } finally {
         setSibuk(null);
      }
   };

   const periksa = async (berkas: File) => {
      setSibuk("pratinjau");
      setPratinjau(null);
      setPesanGalat(null);
      try {
         const res = await imporPesertaNasional(idJenisProgram, berkas, false);
         setPratinjau({ jumlah: res.jumlah, galat: res.galat ?? [] });
      } catch (err) {
         setPesanGalat((err as GalatApi)?.message ?? "Berkas gagal diperiksa.");
      } finally {
         setSibuk(null);
      }
   };

   const simpan = async () => {
      if (!file) return;
      setSibuk("simpan");
      try {
         const res = await imporPesertaNasional(idJenisProgram, file, true);
         toast.success(res.message ?? "Peserta nasional diimpor.");
         reset();
         await muatUlangPesertaNasional(idJenisProgram);
      } catch (err) {
         const gagal = err as GalatApi;
         toast.error(gagal?.message ?? "Impor gagal.");
         if (gagal?.galat?.length) setPratinjau({ jumlah: 0, galat: gagal.galat });
      } finally {
         setSibuk(null);
      }
   };

   const reduceMotion = useReducedMotion();
   const bisaSimpan = pratinjau !== null && pratinjau.galat.length === 0 && pratinjau.jumlah > 0;

   const fade = reduceMotion ? {} : { initial: { opacity: 0, y: -4 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -4 } };

   return (
      <div className="overflow-hidden rounded-lg border">
         <div className="flex flex-col gap-3 border-b bg-muted/40 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
               <h3 className="text-sm font-semibold">Impor dari Excel</h3>
               <p className="text-xs text-muted-foreground">
                  Isi templat, unggah berkasnya, lalu simpan. Berkas diperiksa otomatis sebelum disimpan.
               </p>
            </div>
            <Button variant="outline" size="sm" className="shrink-0" disabled={sibuk !== null} onClick={() => void unduh()}>
               {sibuk === "templat" ? <Spinner /> : <Download />} Unduh template
            </Button>
         </div>

         <div className="space-y-3 p-4">
            <input
               id="berkas-peserta-nasional"
               ref={inputRef}
               type="file"
               className="sr-only"
               accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
               disabled={sibuk !== null}
               onChange={(e) => {
                  const berkas = e.target.files?.[0] ?? null;
                  setFile(berkas);
                  setPratinjau(null);
                  setPesanGalat(null);
                  if (berkas) void periksa(berkas);
               }}
            />
            {file ? (
               <div className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                     <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted">
                        <FileSpreadsheet className="size-4" />
                     </div>
                     <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{file.name}</p>
                        <p className="text-xs text-muted-foreground tabular-nums">{ukuranBerkas(file.size)}</p>
                     </div>
                  </div>
                  <div className="flex flex-wrap gap-2 sm:justify-end">
                     <Button variant="ghost" size="sm" disabled={sibuk !== null} onClick={reset}>
                        <X /> Batal
                     </Button>
                     <Button size="sm" disabled={!bisaSimpan || sibuk !== null} onClick={() => void simpan()}>
                        {sibuk === "simpan" ? <Spinner /> : <Upload />} Simpan impor{bisaSimpan ? ` (${pratinjau.jumlah})` : ""}
                     </Button>
                  </div>
               </div>
            ) : (
               <label
                  htmlFor="berkas-peserta-nasional"
                  className="flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-6 text-center transition-colors hover:border-primary/50 hover:bg-muted/40 has-focus-visible:ring-2 has-focus-visible:ring-ring has-disabled:cursor-not-allowed has-disabled:opacity-60"
               >
                  <div className="flex size-10 items-center justify-center rounded-full bg-muted">
                     <Upload className="size-4" />
                  </div>
                  <span className="text-sm font-medium">Pilih berkas Excel</span>
                  <span className="text-xs text-muted-foreground">Format .xlsx, maksimal 2 MB</span>
               </label>
            )}

            <AnimatePresence mode="wait" initial={false}>
               {sibuk === "pratinjau" && (
                  <motion.div key="periksa" {...fade} className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
                     <Spinner /> Memeriksa berkas...
                  </motion.div>
               )}
               {pesanGalat && (
                  <motion.div
                     key="galat"
                     {...fade}
                     className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm"
                     role="alert"
                  >
                     <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" /> {pesanGalat}
                  </motion.div>
               )}
               {pratinjau && pratinjau.galat.length > 0 && (
                  <motion.div key="baris" {...fade} className="space-y-2" role="alert">
                     <div className="flex items-start gap-2 text-sm">
                        <TriangleAlert className="mt-0.5 size-4 shrink-0 text-destructive" />
                        <span>
                           <span className="font-medium">{pratinjau.galat.length} baris bermasalah.</span> Perbaiki berkas lalu unggah
                           ulang; impor ditolak selama masih ada galat.
                        </span>
                     </div>
                     <GalatTabel galat={pratinjau.galat} />
                  </motion.div>
               )}
               {bisaSimpan && (
                  <motion.div
                     key="siap"
                     {...fade}
                     className="flex items-start gap-2 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm"
                     role="status"
                  >
                     <CircleCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                     <span>
                        <span className="font-medium tabular-nums">{pratinjau.jumlah} baris</span> siap diimpor. Tekan Simpan impor untuk
                        menyimpan.
                     </span>
                  </motion.div>
               )}
            </AnimatePresence>
         </div>
      </div>
   );
}

function DaftarPesertaNasional({ idJenisProgram }: Readonly<{ idJenisProgram: string }>) {
   const [search, setSearch] = useState("");
   const [cari, setCari] = useState("");
   const [status, setStatus] = useState<StatusKlaim | typeof SEMUA>(SEMUA);
   const [page, setPage] = useState(0);
   const [hapus, setHapus] = useState<PesertaNasional | null>(null);
   const [sibuk, setSibuk] = useState(false);

   const params = useMemo(
      () => ({ page, limit: LIMIT, ...(cari ? { search: cari } : {}), ...(status === SEMUA ? {} : { status }) }),
      [page, cari, status],
   );
   const { data, isLoading, error, refetch } = useApiQuery<{ data: PesertaNasional[]; total: number }>({
      url: `${pesertaNasionalEndpoint}/${idJenisProgram}`,
      params,
      options: { retry: false },
   });
   const rows = data?.data ?? [];
   const total = data?.total ?? 0;
   const halamanTerakhir = Math.max(0, Math.ceil(total / LIMIT) - 1);

   const konfirmasiHapus = async () => {
      if (!hapus) return;
      setSibuk(true);
      try {
         const res = await hapusPesertaNasional(idJenisProgram, hapus.id);
         toast.success(res.message ?? "Peserta nasional dihapus.");
         setHapus(null);
      } catch (err) {
         toast.error((err as GalatApi)?.message ?? "Gagal menghapus peserta.");
      } finally {
         setSibuk(false);
         await muatUlangPesertaNasional(idJenisProgram);
      }
   };

   return (
      <div className="space-y-3">
         <div className="flex flex-wrap items-end gap-2">
            <div className="w-full space-y-1 sm:w-auto">
               <Label htmlFor="cari-peserta-nasional" className="text-xs">
                  Cari
               </Label>
               <div className="flex gap-1">
                  <Input
                     id="cari-peserta-nasional"
                     className="w-full sm:w-64"
                     placeholder="Nomor ujian atau nama"
                     value={search}
                     onChange={(e) => setSearch(e.target.value)}
                     onKeyDown={(e) => {
                        if (e.key === "Enter") {
                           setCari(search.trim());
                           setPage(0);
                        }
                     }}
                  />
                  <Button
                     variant="secondary"
                     size="icon"
                     aria-label="Cari"
                     onClick={() => {
                        setCari(search.trim());
                        setPage(0);
                     }}
                  >
                     <Search />
                  </Button>
               </div>
            </div>
            <div className="w-full space-y-1 sm:w-auto">
               <Label htmlFor="filter-klaim-peserta-nasional" className="text-xs">
                  Status klaim
               </Label>
               <Select
                  value={status}
                  onValueChange={(v) => {
                     setStatus(v as StatusKlaim | typeof SEMUA);
                     setPage(0);
                  }}
               >
                  <SelectTrigger id="filter-klaim-peserta-nasional" size="sm" className="w-full sm:w-44">
                     <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                     <SelectItem value={SEMUA}>Semua</SelectItem>
                     <SelectItem value="terklaim">Sudah diklaim</SelectItem>
                     <SelectItem value="belum">Belum diklaim</SelectItem>
                  </SelectContent>
               </Select>
            </div>
         </div>

         {error ? (
            <Empty className="border border-dashed">
               <EmptyHeader>
                  <EmptyTitle>Gagal memuat peserta nasional</EmptyTitle>
                  <EmptyDescription>{(error as { message?: string }).message ?? "Terjadi kesalahan saat mengambil data."}</EmptyDescription>
               </EmptyHeader>
               <Button variant="outline" onClick={() => void refetch()}>
                  Muat ulang
               </Button>
            </Empty>
         ) : (
            <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_peserta_nasional_table">
               {rows.length === 0 ? (
                  <Empty className="border border-dashed">
                     <EmptyHeader>
                        <EmptyTitle>Belum ada peserta</EmptyTitle>
                        <EmptyDescription>Impor berkas Excel peserta lulus nasional, atau ubah filter pencarian.</EmptyDescription>
                     </EmptyHeader>
                  </Empty>
               ) : (
                  <div className="overflow-x-auto rounded-lg border">
                     <Table>
                        <TableHeader>
                           <TableRow>
                              <TableHead>Nomor ujian</TableHead>
                              <TableHead>Nama</TableHead>
                              <TableHead>Tanggal lahir</TableHead>
                              <TableHead>Nama ibu</TableHead>
                              <TableHead>Program studi</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead className="text-right">Aksi</TableHead>
                           </TableRow>
                        </TableHeader>
                        <TableBody>
                           {rows.map((p) => (
                              <TableRow key={p.id}>
                                 <TableCell className="tabular-nums">{p.nomor_ujian}</TableCell>
                                 <TableCell>{p.nama}</TableCell>
                                 <TableCell className="tabular-nums">{formatTanggalID(p.tanggal_lahir, "dd MMM yyyy")}</TableCell>
                                 <TableCell>{p.nama_ibu}</TableCell>
                                 <TableCell>
                                    <div>{p.nama_prodi}</div>
                                    <div className="text-xs text-muted-foreground">{p.kode_prodi}</div>
                                 </TableCell>
                                 <TableCell>
                                    {p.terklaim ? <Badge>Diklaim</Badge> : <Badge variant="outline">Belum diklaim</Badge>}
                                    {p.diklaim_pada && (
                                       <div className="mt-1 text-xs text-muted-foreground">
                                          {formatTanggalID(p.diklaim_pada, "dd MMM yyyy")}
                                       </div>
                                    )}
                                 </TableCell>
                                 <TableCell className="text-right">
                                    {!p.terklaim && (
                                       <Button variant="ghost" size="sm" onClick={() => setHapus(p)}>
                                          <Trash2 /> Hapus
                                       </Button>
                                    )}
                                 </TableCell>
                              </TableRow>
                           ))}
                        </TableBody>
                     </Table>
                  </div>
               )}
            </Skeleton>
         )}

         {total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
               <span className="text-muted-foreground tabular-nums">
                  {total} peserta, halaman {page + 1} dari {halamanTerakhir + 1}
               </span>
               <div className="flex gap-1">
                  <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
                     <ChevronLeft /> Sebelumnya
                  </Button>
                  <Button variant="outline" size="sm" disabled={page >= halamanTerakhir} onClick={() => setPage((p) => p + 1)}>
                     Berikutnya <ChevronRight />
                  </Button>
               </div>
            </div>
         )}

         <AlertDialog open={hapus !== null} onOpenChange={(open) => !open && !sibuk && setHapus(null)}>
            <AlertDialogContent>
               <AlertDialogHeader>
                  <AlertDialogTitle>Hapus {hapus?.nama}?</AlertDialogTitle>
                  <AlertDialogDescription>
                     Baris peserta nomor ujian {hapus?.nomor_ujian} dihapus dari daftar impor. Peserta yang sudah diklaim tidak dapat
                     dihapus.
                  </AlertDialogDescription>
               </AlertDialogHeader>
               <AlertDialogFooter>
                  <AlertDialogCancel disabled={sibuk}>Tutup</AlertDialogCancel>
                  <AlertDialogAction
                     disabled={sibuk}
                     onClick={(event) => {
                        event.preventDefault();
                        void konfirmasiHapus();
                     }}
                  >
                     {sibuk ? <Spinner /> : <Trash2 />} Hapus
                  </AlertDialogAction>
               </AlertDialogFooter>
            </AlertDialogContent>
         </AlertDialog>
      </div>
   );
}

export default function PesertaNasional({ content }: TabProps) {
   const opsi = useMemo(
      () => (content?.jenis_program_periode_pendaftaran ?? []).map((item) => ({ value: item.id, label: item.jenis_program?.nama ?? "-" })),
      [content?.jenis_program_periode_pendaftaran],
   );
   const [pilihan, setPilihan] = useState("");
   const idJenisProgram = pilihan || opsi[0]?.value || "";

   return (
      <Section
         title="Peserta Nasional"
         description="Peserta lulus seleksi nasional diimpor dari Excel, lalu mengklaim datanya sendiri lewat portal pendaftaran."
      >
         {opsi.length === 0 ? (
            <Empty className="border border-dashed">
               <EmptyHeader>
                  <EmptyTitle>Belum ada jenis program</EmptyTitle>
                  <EmptyDescription>Tambahkan jenis program pada periode ini terlebih dahulu.</EmptyDescription>
               </EmptyHeader>
            </Empty>
         ) : (
            <div className="space-y-4">
               <div className="row">
                  <Combobox col="col-12 col-md-2" label="Jenis program" options={opsi} value={idJenisProgram} onChange={setPilihan} />
               </div>
               {idJenisProgram && (
                  <div key={idJenisProgram} className="space-y-4">
                     <ImporPesertaNasional idJenisProgram={idJenisProgram} />
                     <DaftarPesertaNasional idJenisProgram={idJenisProgram} />
                  </div>
               )}
            </div>
         )}
      </Section>
   );
}
