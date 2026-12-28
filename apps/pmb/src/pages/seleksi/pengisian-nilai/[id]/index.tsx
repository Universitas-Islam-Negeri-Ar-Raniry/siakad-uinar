import CardDetail from "@/components/card-detail";
import { DetailItem, DetailList } from "@/components/detail";
import { PageTransition } from "@/components/page-transition";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { FieldDescription, FieldGroup, FieldLegend, FieldSeparator, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { queryClient } from "@/hooks/queryClient";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { Skeleton } from "boneyard-js/react";
import { ArrowLeft, ClipboardList, Download, Lock, RotateCw, Save, TriangleAlert, Upload } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import { endpoint } from "@/pages/pengaturan/jadwal-seleksi/utils";
import { endpoint as daftarEndpoint, ringkasanEndpoint } from "../utils";
import { imporNilai, simpanNilai, unduhTemplat, type DataNilai, type GalatImpor, type PesertaNilai } from "./component/nilai-api";

type Ubahan = { hadir: boolean; nilai: string };

const pesanGagal = (error: unknown, cadangan: string) => {
   const gagal = error as { message?: string; errors?: Record<string, string> };
   return Object.values(gagal?.errors ?? {})[0] ?? gagal?.message ?? cadangan;
};

/** Teks input nilai → angka 0–100 (koma boleh), null bila kosong, undefined bila tidak sah. */
const bacaNilai = (teks: string): number | null | undefined => {
   if (teks.trim() === "") return null;
   const angka = Number(teks.replace(",", "."));
   return Number.isFinite(angka) && angka >= 0 && angka <= 100 ? Math.round(angka * 100) / 100 : undefined;
};

const awal = (p: PesertaNilai): Ubahan => ({ hadir: p.hadir, nilai: p.nilai === null ? "" : String(p.nilai) });

export default function Page() {
   const { id = "" } = useParams();
   const { content, isLoading, error, refetch } = useGetQueryDetail<DataNilai>({ endpoint, id: id ? `${id}/nilai` : undefined });
   const [ubahan, setUbahan] = useState<Record<string, Ubahan>>({});
   const [sibuk, setSibuk] = useState<"simpan" | "impor" | "templat" | null>(null);
   const [galatImpor, setGalatImpor] = useState<GalatImpor[]>([]);
   const fileRef = useRef<HTMLInputElement>(null);

   const peserta = useMemo(() => content?.peserta ?? [], [content?.peserta]);
   const jadwal = content?.jadwal;
   const terkunci = jadwal?.terkunci ?? false;

   const nilaiBaris = (p: PesertaNilai) => ubahan[p.id_pendaftar] ?? awal(p);
   const berubah = peserta.filter((p) => {
      const u = ubahan[p.id_pendaftar];
      if (!u) return false;
      const a = awal(p);
      return u.hadir !== a.hadir || bacaNilai(u.nilai) !== bacaNilai(a.nilai);
   });
   const tidakSah = berubah.filter((p) => nilaiBaris(p).hadir && bacaNilai(nilaiBaris(p).nilai) === undefined);

   const ubah = (p: PesertaNilai, patch: Partial<Ubahan>) => setUbahan((lama) => ({ ...lama, [p.id_pendaftar]: { ...(lama[p.id_pendaftar] ?? awal(p)), ...patch } }));

   const muatUlang = async () => {
      // Progres di daftar pengisian nilai ikut berubah.
      await Promise.all([
         queryClient.invalidateQueries({ predicate: (q) => String(q.queryKey[0] ?? "").startsWith(`${endpoint}/${id}/`) }),
         queryClient.invalidateQueries({ queryKey: [daftarEndpoint] }),
         queryClient.invalidateQueries({ queryKey: [ringkasanEndpoint] }),
      ]);
   };

   const simpan = async () => {
      if (tidakSah.length > 0) return toast.error("Ada nilai yang tidak sah; isi angka 0–100.");
      setSibuk("simpan");
      try {
         const data = berubah.map((p) => {
            const u = nilaiBaris(p);
            return { id_pendaftar: p.id_pendaftar, hadir: u.hadir ? ("IYA" as const) : ("TIDAK" as const), nilai: u.hadir ? (bacaNilai(u.nilai) ?? null) : null };
         });
         const hasil = await simpanNilai(id, data);
         toast.success(hasil.message ?? "Nilai disimpan.");
         setUbahan({});
      } catch (err) {
         toast.error(pesanGagal(err, "Nilai gagal disimpan."));
      } finally {
         setSibuk(null);
         await muatUlang();
      }
   };

   const impor = async (file: File | undefined) => {
      if (!file) return;
      setSibuk("impor");
      setGalatImpor([]);
      try {
         const hasil = await imporNilai(id, file);
         toast.success(hasil.message ?? "Nilai diimpor.");
         setUbahan({});
      } catch (err) {
         const galat = (err as { galat?: GalatImpor[] }).galat ?? [];
         setGalatImpor(galat);
         toast.error(pesanGagal(err, "Impor nilai gagal."));
      } finally {
         setSibuk(null);
         await muatUlang();
      }
   };

   const templat = async () => {
      setSibuk("templat");
      try {
         await unduhTemplat(id);
      } catch (err) {
         toast.error(err instanceof Error ? err.message : "Templat gagal dibuat.");
      } finally {
         setSibuk(null);
      }
   };

   if (!isLoading && (error || !jadwal || !jadwal.pakai_nilai)) {
      const tidakPakai = !error && jadwal && !jadwal.pakai_nilai;
      return (
         <PageTransition>
            <Empty className="w-full border">
               <EmptyHeader>
                  <EmptyMedia variant="icon">
                     <TriangleAlert className={tidakPakai ? undefined : "text-destructive"} />
                  </EmptyMedia>
                  <EmptyTitle>{error ? "Gagal memuat data" : tidakPakai ? "Tahapan ini tidak memakai nilai" : "Jadwal tidak ditemukan"}</EmptyTitle>
                  <EmptyDescription>
                     {error
                        ? "Terjadi kesalahan saat mengambil nilai jadwal seleksi."
                        : tidakPakai
                          ? "Kelulusan tahapan ini tidak berdasarkan nilai dan tidak wajib diikuti."
                          : "Jadwal seleksi ini tidak tersedia atau sudah dihapus."}
                  </EmptyDescription>
               </EmptyHeader>
               <EmptyContent>
                  <div className="flex flex-wrap justify-center gap-2">
                     {error ? (
                        <Button onClick={() => void refetch()}>
                           <RotateCw /> Coba lagi
                        </Button>
                     ) : null}
                     <Button asChild variant="outline">
                        <Link to={daftarEndpoint}>
                           <ArrowLeft /> Kembali ke daftar
                        </Link>
                     </Button>
                  </div>
               </EmptyContent>
            </Empty>
         </PageTransition>
      );
   }

   const ringkasan = content?.ringkasan;
   const bernilai = jadwal?.kelulusan === "nilai";

   return (
      <PageTransition>
         <Skeleton loading={isLoading} name="pengaturan_jadwal_seleksi_nilai">
            <CardDetail
               title="Nilai Peserta"
               endpoint={daftarEndpoint}
               cardAction={
                  <Button onClick={() => void simpan()} disabled={terkunci || sibuk !== null || berubah.length === 0}>
                     {sibuk === "simpan" ? <Spinner /> : <Save />} Simpan perubahan{berubah.length ? ` (${berubah.length})` : ""}
                  </Button>
               }
            >
               <FieldSet>
                  <FieldLegend>Jadwal</FieldLegend>
                  <FieldGroup className="gap-3">
                     <div className="row gap-y-1">
                        <DetailList col="12 col-md-6">
                           <DetailItem label="Periode" value={jadwal?.periode} />
                           <DetailItem label="Tahapan" value={jadwal?.tahapan} />
                           <DetailItem label="Jenis Program" value={jadwal?.jenis_program} />
                        </DetailList>
                        <DetailList col="12 col-md-6">
                           <DetailItem label="Tanggal" value={jadwal?.tanggal} />
                           <DetailItem label="Jam" value={jadwal?.jam} />
                           <DetailItem label="Wajib diikuti" value={jadwal?.wajib ? "Ya" : "Tidak"} />
                        </DetailList>
                     </div>
                  </FieldGroup>
                  {!bernilai && <FieldDescription>Tahapan ini tidak memberi nilai; isi kehadiran saja.</FieldDescription>}
               </FieldSet>

               {terkunci && (
                  <div className="mt-4 flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
                     <Lock className="size-4 shrink-0" /> Nilai terkunci karena kelulusan sudah diumumkan.
                  </div>
               )}

               <FieldSeparator className="my-6" />

               <FieldSet>
                  <div className="flex flex-wrap items-end justify-between gap-3">
                     <div className="space-y-1">
                        <FieldLegend>Peserta</FieldLegend>
                        <div className="flex flex-wrap gap-2 text-sm">
                           <Badge variant="outline" className="tabular-nums">
                              {ringkasan?.peserta ?? 0} peserta
                           </Badge>
                           <Badge variant="outline" className="tabular-nums">
                              {ringkasan?.dinilai ?? 0} dinilai
                           </Badge>
                           <Badge variant="outline" className="tabular-nums">
                              {ringkasan?.tidak_hadir ?? 0} tidak hadir
                           </Badge>
                           <Badge variant={ringkasan?.belum_diisi ? "destructive" : "outline"} className="tabular-nums">
                              {ringkasan?.belum_diisi ?? 0} belum diisi
                           </Badge>
                        </div>
                     </div>
                     <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" disabled={sibuk !== null || peserta.length === 0} onClick={() => void templat()}>
                           {sibuk === "templat" ? <Spinner /> : <Download />} Unduh templat
                        </Button>
                        <Button variant="outline" size="sm" disabled={terkunci || sibuk !== null || peserta.length === 0} onClick={() => fileRef.current?.click()}>
                           {sibuk === "impor" ? <Spinner /> : <Upload />} Impor Excel
                        </Button>
                        <input
                           ref={fileRef}
                           type="file"
                           accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                           className="sr-only"
                           onChange={(event) => {
                              void impor(event.target.files?.[0]);
                              event.target.value = "";
                           }}
                        />
                     </div>
                  </div>

                  {galatImpor.length > 0 && (
                     <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm" role="alert">
                        <p className="mb-1 font-medium text-destructive">Impor dibatalkan; tidak ada nilai yang disimpan.</p>
                        <ul className="list-inside list-disc space-y-0.5">
                           {galatImpor.map((g) => (
                              <li key={`${g.baris}-${g.pesan}`}>
                                 Baris {g.baris}: {g.pesan}
                              </li>
                           ))}
                        </ul>
                     </div>
                  )}

                  {peserta.length === 0 ? (
                     <Empty className="border border-dashed">
                        <EmptyHeader>
                           <EmptyMedia variant="icon">
                              <ClipboardList />
                           </EmptyMedia>
                           <EmptyTitle>Belum ada peserta</EmptyTitle>
                           <EmptyDescription>Peserta muncul setelah berkas dan pas fotonya terverifikasi.</EmptyDescription>
                        </EmptyHeader>
                     </Empty>
                  ) : (
                     <div className="overflow-x-auto rounded-lg border">
                        <Table>
                           <TableHeader>
                              <TableRow>
                                 <TableHead className="w-12">No</TableHead>
                                 <TableHead>No. Ujian</TableHead>
                                 <TableHead>Nama</TableHead>
                                 <TableHead className="hidden md:table-cell">Ruang</TableHead>
                                 <TableHead className="w-20 text-center">Hadir</TableHead>
                                 {bernilai && <TableHead className="w-32">Nilai</TableHead>}
                              </TableRow>
                           </TableHeader>
                           <TableBody>
                              {peserta.map((p, index) => {
                                 const u = nilaiBaris(p);
                                 const salah = u.hadir && bacaNilai(u.nilai) === undefined;
                                 const diubah = berubah.includes(p);
                                 return (
                                    <TableRow key={p.id_pendaftar} data-state={diubah ? "selected" : undefined}>
                                       <TableCell className="tabular-nums text-muted-foreground">{index + 1}</TableCell>
                                       <TableCell className="tabular-nums">{p.kode}</TableCell>
                                       <TableCell>{p.nama}</TableCell>
                                       <TableCell className="hidden text-muted-foreground md:table-cell">{p.ruang ?? "-"}</TableCell>
                                       <TableCell className="text-center">
                                          <Checkbox
                                             checked={u.hadir}
                                             disabled={terkunci}
                                             onCheckedChange={(checked) => ubah(p, { hadir: checked === true })}
                                             aria-label={`Hadir ${p.nama}`}
                                          />
                                       </TableCell>
                                       {bernilai && (
                                          <TableCell>
                                             <Input
                                                inputMode="decimal"
                                                value={u.hadir ? u.nilai : ""}
                                                placeholder={u.hadir ? "0–100" : "Tidak hadir"}
                                                disabled={terkunci || !u.hadir}
                                                aria-invalid={salah}
                                                aria-label={`Nilai ${p.nama}`}
                                                onChange={(event) => ubah(p, { nilai: event.target.value })}
                                                className="h-8 tabular-nums"
                                             />
                                          </TableCell>
                                       )}
                                    </TableRow>
                                 );
                              })}
                           </TableBody>
                        </Table>
                     </div>
                  )}
               </FieldSet>
            </CardDetail>
         </Skeleton>
      </PageTransition>
   );
}
