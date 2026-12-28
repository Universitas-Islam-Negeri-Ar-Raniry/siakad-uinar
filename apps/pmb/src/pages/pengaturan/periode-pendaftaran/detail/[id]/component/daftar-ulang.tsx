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
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import type { ApiError } from "@/hooks/apiClient";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { formatTanggalID } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { BadgeCheck, Download, Eye, RotateCw, TriangleAlert, Undo2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Section, type TabProps } from "./shared";
import {
   ambilJawaban,
   batalkanDaftarUlang,
   daftarUlangEndpoint,
   eksporDaftarUlang,
   LABEL_NIM_DIBATALKAN,
   LABEL_STATUS,
   muatUlangDaftarUlang,
   tandaiLunas,
   type DataDaftarUlang,
   type HasilLunas,
   type JawabanAdmin,
   type PendaftarDaftarUlang,
   type StatusDaftarUlang,
} from "./use-daftar-ulang";

const SEMUA = "semua";

const pesanGagal = (error: unknown, cadangan: string) => {
   const gagal = error as { message?: string; errors?: Record<string, string> };
   return Object.values(gagal?.errors ?? {})[0] ?? gagal?.message ?? cadangan;
};

const varianStatus: Record<StatusDaftarUlang, "default" | "secondary" | "outline"> = { BELUM: "outline", MENUNGGU_PEMBAYARAN: "secondary", LUNAS: "default" };

const bolehLunas = (p: PendaftarDaftarUlang) => p.status === "MENUNGGU_PEMBAYARAN" && p.aktif;

function DaftarUlangJenisProgram({ idJenisProgram }: Readonly<{ idJenisProgram: string }>) {
   const { content, isLoading, error, refetch } = useGetQueryDetail<DataDaftarUlang>({
      endpoint: daftarUlangEndpoint,
      id: idJenisProgram,
      options: { retry: false },
   });
   const [filter, setFilter] = useState<StatusDaftarUlang | typeof SEMUA>(SEMUA);
   const [dipilih, setDipilih] = useState<Set<string>>(new Set());
   const [dialogLunas, setDialogLunas] = useState(false);
   const [catatan, setCatatan] = useState("");
   const [hasil, setHasil] = useState<HasilLunas | null>(null);
   const [batal, setBatal] = useState<PendaftarDaftarUlang | null>(null);
   const [jawaban, setJawaban] = useState<{ pendaftar: PendaftarDaftarUlang; data: JawabanAdmin[] | null } | null>(null);
   const [sibuk, setSibuk] = useState<"lunas" | "batal" | "ekspor" | null>(null);

   const data = content?.pendaftar ? content : undefined;
   const tampil = useMemo(() => (data?.pendaftar ?? []).filter((p) => filter === SEMUA || p.status === filter), [data, filter]);
   const bisaDipilih = tampil.filter(bolehLunas);
   const semuaDipilih = bisaDipilih.length > 0 && bisaDipilih.every((p) => dipilih.has(p.id_pendaftar));

   const pilih = (id: string, on: boolean) =>
      setDipilih((lama) => {
         const baru = new Set(lama);
         if (on) baru.add(id);
         else baru.delete(id);
         return baru;
      });

   const simpanLunas = async () => {
      setSibuk("lunas");
      try {
         const res = await tandaiLunas(idJenisProgram, [...dipilih], catatan.trim());
         setHasil(res);
         toast.success(res.message ?? "Pembayaran ditandai lunas.");
         setDipilih(new Set());
         setCatatan("");
         setDialogLunas(false);
      } catch (err) {
         toast.error(pesanGagal(err, "Gagal menandai lunas."));
      } finally {
         setSibuk(null);
         await muatUlangDaftarUlang(idJenisProgram);
      }
   };

   const simpanBatal = async () => {
      if (!batal) return;
      setSibuk("batal");
      try {
         const res = await batalkanDaftarUlang(idJenisProgram, batal.id_pendaftar);
         toast.success(res.message ?? "Konfirmasi dibatalkan.");
      } catch (err) {
         toast.error(pesanGagal(err, "Gagal membatalkan konfirmasi."));
      } finally {
         setSibuk(null);
         setBatal(null);
         await muatUlangDaftarUlang(idJenisProgram);
      }
   };

   const lihatJawaban = async (p: PendaftarDaftarUlang) => {
      setJawaban({ pendaftar: p, data: null });
      try {
         const res = await ambilJawaban(idJenisProgram, p.id_pendaftar);
         setJawaban({ pendaftar: p, data: res.data });
      } catch (err) {
         toast.error(pesanGagal(err, "Gagal memuat jawaban."));
         setJawaban(null);
      }
   };

   const ekspor = async () => {
      setSibuk("ekspor");
      try {
         await eksporDaftarUlang(idJenisProgram);
      } catch (err) {
         toast.error(err instanceof Error ? err.message : "Ekspor gagal.");
      } finally {
         setSibuk(null);
      }
   };

   if (!isLoading && (error || !data)) {
      const apiError = error as ApiError | null;
      return (
         <Empty className="border border-dashed">
            <EmptyHeader>
               <EmptyMedia variant="icon">
                  <TriangleAlert className="text-destructive" />
               </EmptyMedia>
               <EmptyTitle>Gagal memuat daftar ulang</EmptyTitle>
               <EmptyDescription>{apiError?.message ?? "Terjadi kesalahan saat mengambil data daftar ulang."}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
               <Button variant="outline" onClick={() => void refetch()}>
                  <RotateCw /> Muat ulang
               </Button>
            </EmptyContent>
         </Empty>
      );
   }

   if (data && !data.diumumkan) {
      return (
         <Empty className="border border-dashed">
            <EmptyHeader>
               <EmptyTitle>Belum diumumkan</EmptyTitle>
               <EmptyDescription>Kelulusan jenis program ini belum diumumkan.</EmptyDescription>
            </EmptyHeader>
         </Empty>
      );
   }

   const r = data?.ringkasan;
   return (
      <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_daftar_ulang">
         <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-sm">
               <Badge variant="outline">
                  Masa daftar ulang: {data?.tanggal_awal ? formatTanggalID(data.tanggal_awal) : "-"} – {data?.tanggal_akhir ? formatTanggalID(data.tanggal_akhir) : "-"}
               </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
               {[
                  ["Diterima", r?.diterima],
                  ["Belum daftar ulang", r?.belum],
                  ["Menunggu pembayaran", r?.menunggu],
                  ["Lunas", r?.lunas],
               ].map(([label, nilai]) => (
                  <div key={label} className="rounded-lg border p-3">
                     <div className="text-xs text-muted-foreground">{label}</div>
                     <div className="text-2xl font-semibold tabular-nums">{nilai ?? 0}</div>
                  </div>
               ))}
            </div>

            {hasil?.data && hasil.data.gagal.length > 0 && (
               <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm" role="status">
                  <div className="mb-1 flex items-center gap-2 font-medium">
                     <TriangleAlert className="size-4 shrink-0" /> {hasil.data.gagal.length} pendaftar tidak diproses
                  </div>
                  <ul className="list-inside list-disc">
                     {hasil.data.gagal.map((g) => (
                        <li key={g.kode}>
                           {g.kode}: {g.pesan}
                        </li>
                     ))}
                  </ul>
               </div>
            )}

            <div className="flex flex-wrap items-end gap-2">
               <div className="space-y-1">
                  <Label htmlFor="filter-status-daftar-ulang" className="text-xs">
                     Status
                  </Label>
                  <Select
                     value={filter}
                     onValueChange={(v) => {
                        // Pilihan dikosongkan agar tidak ada baris tersembunyi yang ikut ditandai lunas.
                        setFilter(v as StatusDaftarUlang | typeof SEMUA);
                        setDipilih(new Set());
                     }}
                  >
                     <SelectTrigger id="filter-status-daftar-ulang" size="sm" className="w-52">
                        <SelectValue />
                     </SelectTrigger>
                     <SelectContent>
                        <SelectItem value={SEMUA}>Semua status</SelectItem>
                        {(Object.keys(LABEL_STATUS) as StatusDaftarUlang[]).map((s) => (
                           <SelectItem key={s} value={s}>
                              {LABEL_STATUS[s]}
                           </SelectItem>
                        ))}
                     </SelectContent>
                  </Select>
               </div>
               <Button size="sm" disabled={dipilih.size === 0 || sibuk !== null} onClick={() => setDialogLunas(true)}>
                  <BadgeCheck /> Tandai lunas{dipilih.size > 0 ? ` (${dipilih.size})` : ""}
               </Button>
               <Button variant="outline" size="sm" disabled={sibuk !== null} onClick={() => void ekspor()}>
                  {sibuk === "ekspor" ? <Spinner /> : <Download />} Ekspor Excel
               </Button>
            </div>

            {tampil.length === 0 ? (
               <Empty className="border border-dashed">
                  <EmptyHeader>
                     <EmptyTitle>Tidak ada pendaftar</EmptyTitle>
                     <EmptyDescription>Tidak ada pendaftar diterima dengan status ini.</EmptyDescription>
                  </EmptyHeader>
               </Empty>
            ) : (
               <div className="overflow-x-auto rounded-lg border">
                  <Table>
                     <TableHeader>
                        <TableRow>
                           <TableHead className="w-10">
                              <Checkbox
                                 checked={semuaDipilih}
                                 disabled={bisaDipilih.length === 0}
                                 onCheckedChange={(on) => bisaDipilih.forEach((p) => pilih(p.id_pendaftar, on === true))}
                                 aria-label="Pilih semua yang menunggu pembayaran"
                              />
                           </TableHead>
                           <TableHead>No. Pendaftaran</TableHead>
                           <TableHead>Nama</TableHead>
                           <TableHead>Program studi</TableHead>
                           <TableHead>Status</TableHead>
                           <TableHead>NIM</TableHead>
                           <TableHead className="text-right">Aksi</TableHead>
                        </TableRow>
                     </TableHeader>
                     <TableBody>
                        {tampil.map((p) => (
                           <TableRow key={p.id_pendaftar}>
                              <TableCell>
                                 <Checkbox
                                    checked={dipilih.has(p.id_pendaftar)}
                                    disabled={!bolehLunas(p)}
                                    onCheckedChange={(on) => pilih(p.id_pendaftar, on === true)}
                                    aria-label={`Pilih ${p.nama}`}
                                 />
                              </TableCell>
                              <TableCell className="tabular-nums">{p.kode}</TableCell>
                              <TableCell>{p.nama}</TableCell>
                              <TableCell>{p.prodi}</TableCell>
                              <TableCell>
                                 <div className="flex flex-wrap items-center gap-1">
                                    {p.nim_dibatalkan ? (
                                       <Badge variant="outline" className="border-destructive/50 text-destructive">
                                          {LABEL_NIM_DIBATALKAN}
                                       </Badge>
                                    ) : (
                                       <Badge variant={varianStatus[p.status]}>{LABEL_STATUS[p.status]}</Badge>
                                    )}
                                    {!p.aktif && <Badge variant="destructive">Nonaktif</Badge>}
                                 </div>
                                 <div className="mt-1 text-xs text-muted-foreground">
                                    {p.lunas_pada
                                       ? `Lunas ${formatTanggalID(p.lunas_pada)}`
                                       : p.dikonfirmasi_pada
                                         ? `Konfirmasi ${formatTanggalID(p.dikonfirmasi_pada)}`
                                         : null}
                                 </div>
                              </TableCell>
                              <TableCell className="font-medium tabular-nums">{p.nim ?? "-"}</TableCell>
                              <TableCell className="text-right">
                                 <div className="flex justify-end gap-1">
                                    {p.status !== "BELUM" && (
                                       <Button variant="ghost" size="sm" onClick={() => void lihatJawaban(p)}>
                                          <Eye /> Jawaban
                                       </Button>
                                    )}
                                    {p.status === "MENUNGGU_PEMBAYARAN" && (
                                       <Button variant="ghost" size="sm" disabled={sibuk !== null} onClick={() => setBatal(p)}>
                                          <Undo2 /> Batalkan
                                       </Button>
                                    )}
                                 </div>
                              </TableCell>
                           </TableRow>
                        ))}
                     </TableBody>
                  </Table>
               </div>
            )}
         </div>

         <Dialog open={dialogLunas} onOpenChange={(open) => sibuk === null && setDialogLunas(open)}>
            <DialogContent>
               <DialogHeader>
                  <DialogTitle>Tandai lunas {dipilih.size} pendaftar?</DialogTitle>
                  <DialogDescription>NIM langsung terbit untuk tiap pendaftar dan tidak dapat dibatalkan.</DialogDescription>
               </DialogHeader>
               <div className="space-y-2">
                  <Label htmlFor="catatan-pembayaran">Catatan pembayaran</Label>
                  <Textarea
                     id="catatan-pembayaran"
                     value={catatan}
                     maxLength={500}
                     placeholder="Mis. nomor bukti transfer atau nomor invoice"
                     onChange={(e) => setCatatan(e.target.value)}
                  />
               </div>
               <DialogFooter>
                  <Button variant="outline" disabled={sibuk !== null} onClick={() => setDialogLunas(false)}>
                     Batal
                  </Button>
                  <Button disabled={sibuk !== null || !catatan.trim()} onClick={() => void simpanLunas()}>
                     {sibuk === "lunas" ? <Spinner /> : <BadgeCheck />} Tandai lunas
                  </Button>
               </DialogFooter>
            </DialogContent>
         </Dialog>

         <AlertDialog open={batal !== null} onOpenChange={(open) => !open && sibuk === null && setBatal(null)}>
            <AlertDialogContent>
               <AlertDialogHeader>
                  <AlertDialogTitle>Batalkan konfirmasi {batal?.nama}?</AlertDialogTitle>
                  <AlertDialogDescription>Jawaban kuesioner ikut dihapus. Pendaftar dapat mengisi ulang selama masa daftar ulang masih berjalan.</AlertDialogDescription>
               </AlertDialogHeader>
               <AlertDialogFooter>
                  <AlertDialogCancel disabled={sibuk !== null}>Tutup</AlertDialogCancel>
                  <AlertDialogAction
                     disabled={sibuk !== null}
                     onClick={(event) => {
                        event.preventDefault();
                        void simpanBatal();
                     }}
                  >
                     {sibuk === "batal" ? <Spinner /> : <Undo2 />} Batalkan konfirmasi
                  </AlertDialogAction>
               </AlertDialogFooter>
            </AlertDialogContent>
         </AlertDialog>

         <Dialog open={jawaban !== null} onOpenChange={(open) => !open && setJawaban(null)}>
            <DialogContent className="max-h-[85vh] overflow-y-auto">
               <DialogHeader>
                  <DialogTitle>Jawaban kuesioner</DialogTitle>
                  <DialogDescription>
                     {jawaban?.pendaftar.kode} — {jawaban?.pendaftar.nama}
                  </DialogDescription>
               </DialogHeader>
               {jawaban?.data === null ? (
                  <div className="flex justify-center py-6">
                     <Spinner />
                  </div>
               ) : jawaban?.data.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Periode ini tidak memakai kuesioner.</p>
               ) : (
                  <ol className="space-y-3 text-sm">
                     {jawaban?.data.map((q) => (
                        <li key={q.id}>
                           <div className="font-medium">{q.pertanyaan}</div>
                           <div className="text-muted-foreground">{q.jawaban.length ? q.jawaban.join(", ") : "-"}</div>
                        </li>
                     ))}
                  </ol>
               )}
            </DialogContent>
         </Dialog>
      </Skeleton>
   );
}

export default function DaftarUlang({ content }: TabProps) {
   const opsi = useMemo(
      () =>
         (content?.jenis_program_periode_pendaftaran ?? []).map((item) => ({
            value: item.id,
            label: item.jenis_program?.nama ?? "-",
         })),
      [content?.jenis_program_periode_pendaftaran],
   );
   const [pilihan, setPilihan] = useState("");
   const idJenisProgram = pilihan || opsi[0]?.value || "";

   return (
      <Section title="Daftar Ulang" description="Pendaftar diterima mengonfirmasi daftar ulang di portal; NIM terbit saat pembayaran ditandai lunas.">
         {opsi.length === 0 ? (
            <Empty className="border border-dashed">
               <EmptyHeader>
                  <EmptyTitle>Belum ada jenis program</EmptyTitle>
                  <EmptyDescription>Tambahkan jenis program pada periode ini terlebih dahulu.</EmptyDescription>
               </EmptyHeader>
            </Empty>
         ) : (
            <>
               <div className="row">
                  <Combobox col="12 col-md-6" label="Jenis program" options={opsi} value={idJenisProgram} onChange={setPilihan} />
               </div>
               {idJenisProgram && <DaftarUlangJenisProgram key={idJenisProgram} idJenisProgram={idJenisProgram} />}
            </>
         )}
      </Section>
   );
}
