import { useState } from "react";
import { ClipboardCheckIcon, DownloadIcon } from "lucide-react";
import FormAlert from "@/components/auth/form-alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { formatTanggal } from "@/lib/domain/format";
import { galatField, pesanGalat, unduhBuktiDaftarUlang, useKuesionerDaftarUlang, useSimpan } from "@/lib/portal/api";
import type { DaftarUlang as Data, JawabanKuesioner, PertanyaanKuesioner } from "@/lib/portal/types";

const fmtWaktu = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

type Isian = Record<string, { pilihan: string[]; teks: string }>;

const awalIsian = (pertanyaan: PertanyaanKuesioner[], jawaban: JawabanKuesioner[]): Isian =>
   Object.fromEntries(
      pertanyaan.map((q) => {
         const j = jawaban.find((x) => x.id_kuesioner_pmb === q.id);
         return [q.id, { pilihan: j?.id_pilihan ?? [], teks: j?.teks ?? "" }];
      }),
   );

function Pertanyaan({
   q,
   nilai,
   ubah,
   galat,
   hanyaBaca,
}: {
   q: PertanyaanKuesioner;
   nilai: { pilihan: string[]; teks: string };
   ubah: (v: { pilihan: string[]; teks: string }) => void;
   galat?: string;
   hanyaBaca: boolean;
}) {
   const idTeks = `kuesioner-${q.id}`;
   return (
      <fieldset className="space-y-2" aria-invalid={galat ? true : undefined}>
         <legend className="text-sm font-medium">
            {q.pertanyaan}
            {q.wajib && <span className="text-destructive"> *</span>}
         </legend>
         {q.jenis === "pertanyaan_terbuka" && (
            <Textarea id={idTeks} aria-label={q.pertanyaan} value={nilai.teks} maxLength={2000} disabled={hanyaBaca} onChange={(e) => ubah({ ...nilai, teks: e.target.value })} />
         )}
         {q.jenis === "jawaban_tunggal" && (
            <RadioGroup value={nilai.pilihan[0] ?? ""} onValueChange={(v) => ubah({ ...nilai, pilihan: [v] })} disabled={hanyaBaca}>
               {q.pilihan.map((p) => (
                  <div key={p.id} className="flex items-center gap-2">
                     <RadioGroupItem id={`${q.id}-${p.id}`} value={p.id} />
                     <Label htmlFor={`${q.id}-${p.id}`} className="font-normal">
                        {p.nama}
                     </Label>
                  </div>
               ))}
            </RadioGroup>
         )}
         {q.jenis === "jawaban_ganda" && (
            <div className="space-y-2">
               {q.pilihan.map((p) => (
                  <div key={p.id} className="flex items-center gap-2">
                     <Checkbox
                        id={`${q.id}-${p.id}`}
                        checked={nilai.pilihan.includes(p.id)}
                        disabled={hanyaBaca}
                        onCheckedChange={(on) =>
                           ubah({ ...nilai, pilihan: on === true ? [...nilai.pilihan, p.id] : nilai.pilihan.filter((x) => x !== p.id) })
                        }
                     />
                     <Label htmlFor={`${q.id}-${p.id}`} className="font-normal">
                        {p.nama}
                     </Label>
                  </div>
               ))}
            </div>
         )}
         {galat && <p className="text-sm text-destructive">{galat}</p>}
      </fieldset>
   );
}

function Kuesioner({ idPendaftar, hanyaBaca, alasanTolak = null }: { idPendaftar: string; hanyaBaca: boolean; alasanTolak?: string | null }) {
   const query = useKuesionerDaftarUlang(idPendaftar, true);
   const simpan = useSimpan<{ jawaban: JawabanKuesioner[] }>(`/${idPendaftar}/daftar-ulang`, "POST");
   const [isian, setIsian] = useState<Isian | null>(null);
   const [konfirmasi, setKonfirmasi] = useState(false);

   if (query.isPending) return <Skeleton className="h-48 w-full rounded-xl" />;
   if (query.isError) return <FormAlert message={pesanGalat(query.error)} />;

   const { pertanyaan, jawaban } = query.data;
   const nilai = isian ?? awalIsian(pertanyaan, jawaban);
   const galat = galatField(simpan.error);

   const kirim = () => {
      const body = pertanyaan.map((q) =>
         q.jenis === "pertanyaan_terbuka" ? { id_kuesioner_pmb: q.id, teks: nilai[q.id]?.teks ?? "" } : { id_kuesioner_pmb: q.id, id_pilihan: nilai[q.id]?.pilihan ?? [] },
      );
      simpan.mutate({ jawaban: body }, { onSettled: () => setKonfirmasi(false) });
   };

   return (
      <div className="space-y-4">
         {pertanyaan.length > 0 && (
            <div className="space-y-4 rounded-xl border p-4">
               <h3 className="text-sm font-semibold">Kuesioner daftar ulang</h3>
               {pertanyaan.map((q) => (
                  <Pertanyaan
                     key={q.id}
                     q={q}
                     nilai={nilai[q.id] ?? { pilihan: [], teks: "" }}
                     ubah={(v) => setIsian({ ...nilai, [q.id]: v })}
                     galat={galat[`kuesioner.${q.id}`]}
                     hanyaBaca={hanyaBaca}
                  />
               ))}
            </div>
         )}
         {!hanyaBaca && alasanTolak && <FormAlert message={alasanTolak} />}
         {!hanyaBaca && !alasanTolak && (
            <>
               <FormAlert message={simpan.isError && Object.keys(galat).length === 0 ? pesanGalat(simpan.error) : null} />
               {simpan.isError && Object.keys(galat).length > 0 && <FormAlert message="Lengkapi pertanyaan yang ditandai." />}
               <Button type="button" onClick={() => setKonfirmasi(true)} disabled={simpan.isPending}>
                  <ClipboardCheckIcon /> Konfirmasi daftar ulang
               </Button>
               <Dialog open={konfirmasi} onOpenChange={(open) => !simpan.isPending && setKonfirmasi(open)}>
                  <DialogContent>
                     <DialogHeader>
                        <DialogTitle>Konfirmasi daftar ulang?</DialogTitle>
                        <DialogDescription>Jawaban kuesioner tidak dapat diubah setelah konfirmasi. NIM terbit setelah pembayaran dinyatakan lunas oleh panitia.</DialogDescription>
                     </DialogHeader>
                     <DialogFooter>
                        <Button variant="outline" onClick={() => setKonfirmasi(false)} disabled={simpan.isPending}>
                           Batal
                        </Button>
                        <Button onClick={kirim} disabled={simpan.isPending}>
                           {simpan.isPending ? <Spinner /> : <ClipboardCheckIcon />} Konfirmasi
                        </Button>
                     </DialogFooter>
                  </DialogContent>
               </Dialog>
            </>
         )}
      </div>
   );
}

export default function DaftarUlang({ idPendaftar, daftarUlang }: { idPendaftar: string; daftarUlang: Data | null | undefined }) {
   const [sibuk, setSibuk] = useState(false);
   const [galat, setGalat] = useState<string | null>(null);

   if (!daftarUlang) return null;
   const d = daftarUlang;
   const rentang = `${formatTanggal(d.tanggal_awal)} – ${formatTanggal(d.tanggal_akhir)}`;

   const unduh = async () => {
      setGalat(null);
      setSibuk(true);
      try {
         await unduhBuktiDaftarUlang(idPendaftar);
      } catch (error) {
         setGalat(pesanGalat(error));
      } finally {
         setSibuk(false);
      }
   };

   return (
      <section className="space-y-3 rounded-2xl border p-4">
         <div>
            <h2 className="font-medium">Daftar ulang</h2>
            <p className="mt-1 text-sm text-muted-foreground">Masa daftar ulang: {rentang}</p>
         </div>

         {d.status === "LUNAS" && (
            <div className="space-y-3">
               <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-4">
                  <div className="text-sm text-muted-foreground">Nomor Induk Mahasiswa (NIM)</div>
                  <div className="text-2xl font-semibold tracking-wide tabular-nums">{d.nim}</div>
                  {d.lunas_pada && <div className="mt-1 text-xs text-muted-foreground">Pembayaran lunas {fmtWaktu.format(new Date(d.lunas_pada))}</div>}
               </div>
               <Button type="button" onClick={() => void unduh()} disabled={sibuk}>
                  {sibuk ? <Spinner /> : <DownloadIcon />}
                  Unduh bukti daftar ulang
               </Button>
               <FormAlert message={galat} />
            </div>
         )}

         {d.status === "DIBATALKAN" && <FormAlert message="NIM Anda telah dibatalkan karena pengunduran diri. Hubungi panitia PMB bila ini keliru." />}

         {d.status === "MENUNGGU_PEMBAYARAN" && (
            <>
               <FormAlert tone="success" message="Selesaikan pembayaran daftar ulang. NIM terbit setelah pembayaran dinyatakan lunas oleh panitia." />
               <Kuesioner idPendaftar={idPendaftar} hanyaBaca />
            </>
         )}

         {d.status === "BELUM" && d.fase === "BELUM_DIBUKA" && <p className="text-sm">Daftar ulang dapat dilakukan mulai {formatTanggal(d.tanggal_awal)}.</p>}
         {d.status === "BELUM" && d.fase === "BERAKHIR" && <FormAlert message="Masa daftar ulang sudah berakhir. Hubungi panitia PMB." />}
         {d.status === "BELUM" && d.fase === "DIBUKA" && <Kuesioner idPendaftar={idPendaftar} hanyaBaca={false} alasanTolak={d.alasan_tolak} />}
      </section>
   );
}
