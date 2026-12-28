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
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { SelectControl } from "@/components/forms/select-control";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { ApiError } from "@/hooks/apiClient";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { formatTanggalID } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { Award, Calculator, Download, Lock, RotateCw, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Section, type TabProps } from "./shared";
import {
   eksporKelulusan,
   kelulusanEndpoint,
   keputusanAwal,
   muatUlangKelulusan,
   tetapkanKelulusan,
   type DataKelulusan,
   type Keputusan,
} from "./use-kelulusan";
import { prodiMelebihiKuota } from "./keputusan";

const TIDAK = "tidak";

const pesanGagal = (error: unknown, cadangan: string) => {
   const gagal = error as { message?: string; errors?: Record<string, string> };
   return Object.values(gagal?.errors ?? {})[0] ?? gagal?.message ?? cadangan;
};

/** Isi tab untuk satu jenis program; dipasang ulang (key) saat jenis program berganti agar keputusan lokal ter-reset. */
function KelulusanJenisProgram({ idJenisProgram }: Readonly<{ idJenisProgram: string }>) {
   const { content, isLoading, error, refetch } = useGetQueryDetail<DataKelulusan>({
      endpoint: kelulusanEndpoint,
      id: idJenisProgram,
      options: { retry: false },
   });
   const [ubahan, setUbahan] = useState<Record<string, Keputusan>>({});
   const [pakaiUsulan, setPakaiUsulan] = useState(false);
   const [konfirmasi, setKonfirmasi] = useState(false);
   const [sibuk, setSibuk] = useState<"tetapkan" | "ekspor" | "hitung" | null>(null);

   const data = content?.usulan ? content : undefined;
   const terkunci = data?.terkunci ?? false;

   const keputusan = useMemo(() => {
      if (!data) return new Map<string, Keputusan>();
      return new Map(data.usulan.map((u) => [u.id_pendaftar, ubahan[u.id_pendaftar] ?? keputusanAwal(data, u, pakaiUsulan)]));
   }, [data, ubahan, pakaiUsulan]);

   const terimaPerProdi = useMemo(() => {
      const jumlah = new Map<string, number>();
      for (const k of keputusan.values()) if (k.id_program_studi !== null) jumlah.set(k.id_program_studi, (jumlah.get(k.id_program_studi) ?? 0) + 1);
      return jumlah;
   }, [keputusan]);
   const melebihi = useMemo(() => (data ? prodiMelebihiKuota(data.prodi, terimaPerProdi) : []), [data, terimaPerProdi]);

   const ubah = (id: string, patch: Partial<Keputusan>) =>
      setUbahan((lama) => {
         const dasar = lama[id] ?? keputusan.get(id) ?? { id_program_studi: null, cadangan: false };
         return { ...lama, [id]: { ...dasar, ...patch } };
      });

   const hitungUlang = async () => {
      setSibuk("hitung");
      setUbahan({});
      setPakaiUsulan(true);
      await refetch();
      setSibuk(null);
   };

   const tetapkan = async () => {
      if (!data) return;
      setSibuk("tetapkan");
      try {
         const body = data.usulan.map((u) => ({ id_pendaftar: u.id_pendaftar, ...(keputusan.get(u.id_pendaftar) ?? { id_program_studi: null, cadangan: false }) }));
         const hasil = await tetapkanKelulusan(idJenisProgram, body);
         toast.success(hasil.message ?? "Kelulusan ditetapkan.");
         setUbahan({});
         setPakaiUsulan(false);
      } catch (err) {
         toast.error(pesanGagal(err, "Kelulusan gagal ditetapkan."));
      } finally {
         setSibuk(null);
         setKonfirmasi(false);
         await muatUlangKelulusan(idJenisProgram);
      }
   };

   const ekspor = async () => {
      setSibuk("ekspor");
      try {
         await eksporKelulusan(idJenisProgram);
      } catch (err) {
         toast.error(err instanceof Error ? err.message : "Ekspor gagal.");
      } finally {
         setSibuk(null);
      }
   };

   if (!isLoading && (error || !data)) {
      const apiError = error as ApiError | null;
      const kuota = apiError?.status === 409;
      return (
         <Empty className="border border-dashed">
            <EmptyHeader>
               <EmptyMedia variant="icon">
                  <TriangleAlert className={kuota ? undefined : "text-destructive"} />
               </EmptyMedia>
               <EmptyTitle>{kuota ? "Kuota belum lengkap" : "Gagal memuat kelulusan"}</EmptyTitle>
               <EmptyDescription>{apiError?.message ?? "Terjadi kesalahan saat mengambil data kelulusan."}</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
               <Button variant="outline" onClick={() => void refetch()}>
                  <RotateCw /> Muat ulang
               </Button>
            </EmptyContent>
         </Empty>
      );
   }

   const diterima = [...terimaPerProdi.values()].reduce((a, b) => a + b, 0);

   return (
      <Skeleton loading={isLoading} name="pengaturan_periode_pendaftaran_detail_kelulusan">
         <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-sm">
               {data?.ditetapkan ? (
                  <Badge variant="secondary">
                     Ditetapkan {formatTanggalID(data.ditetapkan.pada)}
                     {data.ditetapkan.oleh ? ` oleh ${data.ditetapkan.oleh}` : ""}
                  </Badge>
               ) : (
                  <Badge variant="outline">Belum ditetapkan</Badge>
               )}
               <Badge variant="outline">Pengumuman: {data?.tanggal_pengumuman ? formatTanggalID(data.tanggal_pengumuman) : "belum diisi"}</Badge>
               {pakaiUsulan && data?.ditetapkan && <Badge variant="outline">Menampilkan rekomendasi dan usulan baru (belum disimpan)</Badge>}
            </div>

            {terkunci && (
               <div className="flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
                  <Lock className="size-4 shrink-0" /> Kelulusan terkunci karena sudah diumumkan.
               </div>
            )}
            {!terkunci && (data?.belum_termasuk_penetapan ?? 0) > 0 && (
               <div className="flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm" role="status">
                  <TriangleAlert className="size-4 shrink-0" /> {data?.belum_termasuk_penetapan} peserta belum tercakup penetapan terakhir (mis. baru
                  terverifikasi). Tinjau lalu tetapkan ulang agar mereka tidak otomatis dianggap tidak diterima.
               </div>
            )}
            {!terkunci && (data?.nilai_berubah_sesudah_penetapan ?? 0) > 0 && (
               <div className="flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm" role="status">
                  <TriangleAlert className="size-4 shrink-0" /> Nilai {data?.nilai_berubah_sesudah_penetapan} peserta berubah sesudah penetapan terakhir. Hasil
                  tersimpan belum memakai nilai itu; tinjau lalu tetapkan ulang.
               </div>
            )}
            {!terkunci && melebihi.length > 0 && (
               <div className="flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm" role="status">
                  <TriangleAlert className="size-4 shrink-0" /> Melebihi kuota: {melebihi.join(", ")}. Rekomendasi prodi tidak dibatasi kuota; sesuaikan
                  keputusan sebelum menetapkan.
               </div>
            )}
            {data && data.bobot_total !== 100 && data.usulan.some((u) => u.peringkat !== null) && (
               <div className="flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
                  <TriangleAlert className="size-4 shrink-0" /> Total bobot tahapan bernilai {data.bobot_total}%, bukan 100%. Nilai akhir dihitung dengan bobot apa
                  adanya.
               </div>
            )}

            <div className="flex flex-wrap gap-2">
               <Button variant="outline" size="sm" disabled={terkunci || sibuk !== null} onClick={() => void hitungUlang()}>
                  {sibuk === "hitung" ? <Spinner /> : <Calculator />} Hitung ulang usulan
               </Button>
               <Button size="sm" disabled={terkunci || sibuk !== null || !data?.usulan.length} onClick={() => setKonfirmasi(true)}>
                  <Award /> Tetapkan
               </Button>
               <Button variant="outline" size="sm" disabled={sibuk !== null || !data?.ditetapkan} onClick={() => void ekspor()}>
                  {sibuk === "ekspor" ? <Spinner /> : <Download />} Ekspor Excel
               </Button>
            </div>

            <div className="overflow-x-auto rounded-lg border">
               <Table>
                  <TableHeader>
                     <TableRow>
                        <TableHead>Program studi</TableHead>
                        <TableHead className="text-right">Kuota</TableHead>
                        <TableHead className="text-right">Diterima</TableHead>
                        <TableHead className="text-right">Sisa</TableHead>
                     </TableRow>
                  </TableHeader>
                  <TableBody>
                     {data?.prodi.map((p) => {
                        const terima = terimaPerProdi.get(p.id_program_studi) ?? 0;
                        const lebih = p.kuota !== null && terima > p.kuota;
                        return (
                           <TableRow key={p.id_program_studi}>
                              <TableCell>{p.nama}</TableCell>
                              <TableCell className="text-right tabular-nums">{p.kuota ?? "-"}</TableCell>
                              <TableCell className="text-right tabular-nums">
                                 {lebih ? <Badge variant="destructive">{terima}</Badge> : terima}
                              </TableCell>
                              <TableCell className="text-right tabular-nums">{p.kuota === null ? "-" : p.kuota - terima}</TableCell>
                           </TableRow>
                        );
                     })}
                  </TableBody>
               </Table>
            </div>

            {data?.usulan.length === 0 ? (
               <Empty className="border border-dashed">
                  <EmptyHeader>
                     <EmptyTitle>Belum ada peserta</EmptyTitle>
                     <EmptyDescription>Peserta muncul setelah berkas dan pas fotonya terverifikasi.</EmptyDescription>
                  </EmptyHeader>
               </Empty>
            ) : (
               <div className="overflow-x-auto rounded-lg border">
                  <Table>
                     <TableHeader>
                        <TableRow>
                           <TableHead className="w-16">Rank</TableHead>
                           <TableHead>No. Ujian</TableHead>
                           <TableHead>Nama</TableHead>
                           <TableHead className="text-right">Nilai akhir</TableHead>
                           <TableHead className="min-w-56">Keputusan</TableHead>
                           <TableHead className="w-24 text-center">Cadangan</TableHead>
                        </TableRow>
                     </TableHeader>
                     <TableBody>
                        {data?.usulan.map((u) => {
                           const k = keputusan.get(u.id_pendaftar);
                           return (
                              <TableRow key={u.id_pendaftar}>
                                 <TableCell className="tabular-nums text-muted-foreground">{u.peringkat ?? "-"}</TableCell>
                                 <TableCell className="tabular-nums">{u.kode}</TableCell>
                                 <TableCell>
                                    <div>{u.nama}</div>
                                    {u.alasan && <div className="text-xs text-muted-foreground">{u.alasan}</div>}
                                 </TableCell>
                                 <TableCell className="text-right tabular-nums">{u.nilai_akhir ?? "-"}</TableCell>
                                 <TableCell>
                                    <SelectControl
                                       size="sm"
                                       value={k?.id_program_studi === null || k === undefined ? TIDAK : String(k.id_program_studi)}
                                       onChange={(value) => ubah(u.id_pendaftar, { id_program_studi: value === TIDAK ? null : value })}
                                       disabled={terkunci}
                                       aria-label={`Keputusan ${u.nama}`}
                                       options={[
                                          { value: TIDAK, label: "Tidak diterima" },
                                          ...u.pilihan.map((p) => ({
                                             value: String(p.id_program_studi),
                                             label: `Pilihan ${p.pilihan_ke}: ${p.nama}`,
                                          })),
                                       ]}
                                    />
                                    {u.rekomendasi !== null && k?.id_program_studi === u.rekomendasi && (
                                       <Badge variant="outline" className="mt-1">
                                          Rekomendasi
                                       </Badge>
                                    )}
                                 </TableCell>
                                 <TableCell className="text-center">
                                    <Checkbox
                                       checked={k?.cadangan ?? false}
                                       disabled={terkunci}
                                       onCheckedChange={(checked) => ubah(u.id_pendaftar, { cadangan: checked === true })}
                                       aria-label={`Cadangan ${u.nama}`}
                                    />
                                 </TableCell>
                              </TableRow>
                           );
                        })}
                     </TableBody>
                  </Table>
               </div>
            )}
         </div>

         <AlertDialog open={konfirmasi} onOpenChange={(open) => sibuk === null && setKonfirmasi(open)}>
            <AlertDialogContent>
               <AlertDialogHeader>
                  <AlertDialogTitle>Tetapkan kelulusan {data?.jenis_program}?</AlertDialogTitle>
                  <AlertDialogDescription>
                     {diterima} pendaftar diterima. Hasil sebelumnya untuk jenis program ini akan diganti. Pendaftar melihat hasil mulai tanggal pengumuman
                     {data?.tanggal_pengumuman ? ` (${formatTanggalID(data.tanggal_pengumuman)})` : ""}.
                  </AlertDialogDescription>
               </AlertDialogHeader>
               <AlertDialogFooter>
                  <AlertDialogCancel disabled={sibuk !== null}>Batal</AlertDialogCancel>
                  <AlertDialogAction
                     disabled={sibuk !== null}
                     onClick={(event) => {
                        event.preventDefault();
                        void tetapkan();
                     }}
                  >
                     {sibuk === "tetapkan" ? <Spinner /> : <Award />} Tetapkan
                  </AlertDialogAction>
               </AlertDialogFooter>
            </AlertDialogContent>
         </AlertDialog>
      </Skeleton>
   );
}

export default function Kelulusan({ content }: TabProps) {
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
      <Section title="Kelulusan" description="Usulan dihitung dari nilai terkini: urut nilai akhir, diterima di pilihan tertinggi yang masih ada kuota.">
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
               {idJenisProgram && <KelulusanJenisProgram key={idJenisProgram} idJenisProgram={idJenisProgram} />}
            </>
         )}
      </Section>
   );
}
