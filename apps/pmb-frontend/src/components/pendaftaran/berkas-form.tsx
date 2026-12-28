import { useId, useRef, useState, type FormEvent } from "react";
import { CheckCircle2Icon, ClockIcon, DownloadIcon, EyeIcon, FileUpIcon, LinkIcon, Trash2Icon, XCircleIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import FormAlert from "@/components/auth/form-alert";
import QueryError from "@/components/query-error";
import { galatField, lihatBerkas, pesanGalat, useAksi, useBerkas, useKirimBerkas } from "@/lib/portal/api";
import type { BerkasSyarat } from "@/lib/portal/types";

const TERIMA = "application/pdf,image/jpeg,image/png";
const UKURAN_MAKS = 5 * 1024 * 1024;

/** Status verifikasi yang dilihat pendaftar setelah finalisasi. */
function StatusVerifikasi({ syarat }: { syarat: BerkasSyarat }) {
   const { status_tampil: status, berkas } = syarat;
   if (!status) return null;
   if (status === "VALID")
      return (
         <p className="flex items-center gap-1.5 text-sm text-primary">
            <CheckCircle2Icon className="size-4" aria-hidden /> Valid
         </p>
      );
   if (status === "MENUNGGU")
      return (
         <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <ClockIcon className="size-4" aria-hidden /> Menunggu verifikasi
         </p>
      );
   return (
      <p className="flex items-start gap-1.5 text-sm text-destructive">
         <XCircleIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
         <span>
            {status === "TIDAK_VALID" ? "Tidak valid" : "Belum diunggah (wajib)"}
            {status === "TIDAK_VALID" && berkas?.catatan_verifikasi ? ` — ${berkas.catatan_verifikasi}` : ""}
         </span>
      </p>
   );
}

function BarisBerkas({
   idPendaftar,
   syarat,
   terkunci,
   final,
}: {
   idPendaftar: string;
   syarat: BerkasSyarat;
   terkunci: boolean;
   final: boolean;
}) {
   const kirim = useKirimBerkas(idPendaftar);
   const hapus = useAksi();
   const fileRef = useRef<HTMLInputElement>(null);
   const petunjukId = useId();
   const galatId = useId();
   const [galatLokal, setGalatLokal] = useState<string | null>(null);
   const [membuka, setMembuka] = useState(false);
   const [progresUnggah, setProgresUnggah] = useState<number | null>(null);
   const { syarat_seleksi: s, berkas } = syarat;
   const tautan = s.tipe_syarat === "link";
   // Setelah finalisasi, hanya berkas yang perlu diperbaiki yang boleh diunggah ulang.
   const bisaUnggah = !terkunci || syarat.boleh_perbaiki;
   const sibuk = kirim.isPending || hapus.isPending;
   const galat =
      galatLokal ??
      (kirim.isError
         ? (Object.values(galatField(kirim.error))[0] ?? pesanGalat(kirim.error))
         : hapus.isError
           ? pesanGalat(hapus.error)
           : null);

   const pilihBerkas = (file: File | undefined) => {
      if (!file) return;
      setGalatLokal(null);
      setProgresUnggah(null);
      if (!TERIMA.split(",").includes(file.type)) return setGalatLokal("Berkas harus PDF, JPG, atau PNG.");
      if (file.size > UKURAN_MAKS) return setGalatLokal("Ukuran berkas maksimal 5 MB.");
      setProgresUnggah(0);
      kirim.mutate(
         { idSyarat: syarat.id, isi: file, onProgress: setProgresUnggah },
         { onSettled: () => setProgresUnggah(null) },
      );
   };

   const simpanTautan = (ev: FormEvent<HTMLFormElement>) => {
      ev.preventDefault();
      setGalatLokal(null);
      const link = String(new FormData(ev.currentTarget).get("link") ?? "").trim();
      kirim.mutate({ idSyarat: syarat.id, isi: link });
   };

   const buka = async () => {
      setGalatLokal(null);
      setMembuka(true);
      try {
         await lihatBerkas(idPendaftar, syarat.id);
      } catch (error) {
         setGalatLokal(pesanGalat(error));
      } finally {
         setMembuka(false);
      }
   };

   return (
      <li className="space-y-3 rounded-2xl border p-4">
         <div className="flex flex-wrap items-start gap-2">
            {berkas ? (
               <CheckCircle2Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            ) : (
               <FileUpIcon className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
            )}
            <p className="min-w-0 flex-1 text-sm font-medium">{s.nama}</p>
            <Badge variant={syarat.wajib === "IYA" ? "secondary" : "outline"}>{syarat.wajib === "IYA" ? "Wajib" : "Opsional"}</Badge>
         </div>

         {final && <StatusVerifikasi syarat={syarat} />}

         {s.link_file_template && (
            <a
               href={s.link_file_template}
               target="_blank"
               rel="noopener noreferrer"
               className="inline-flex items-center gap-1 text-sm text-primary underline-offset-4 hover:underline"
            >
               <DownloadIcon className="size-4" aria-hidden /> Unduh templat
            </a>
         )}

         {tautan ? (
            <form onSubmit={simpanTautan} className="flex flex-col gap-2 sm:flex-row">
               <Input
                  key={berkas?.link ?? ""}
                  name="link"
                  type="url"
                  required
                  defaultValue={berkas?.link ?? ""}
                  placeholder="https://…"
                  aria-label={`Tautan ${s.nama}`}
                  aria-invalid={Boolean(galat) || undefined}
                  aria-describedby={galat ? galatId : undefined}
                  disabled={!bisaUnggah || sibuk}
                  className="flex-1"
               />
               {bisaUnggah && (
                  <Button type="submit" disabled={sibuk}>
                     {kirim.isPending ? <Spinner /> : <LinkIcon aria-hidden />}
                     Simpan tautan
                  </Button>
               )}
            </form>
         ) : (
            <div className="flex flex-wrap items-center gap-2">
               {berkas ? (
                  <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground" title={berkas.nama_berkas ?? undefined}>
                     {berkas.nama_berkas ?? "Berkas terunggah"}
                  </span>
               ) : (
                  <span className="flex-1 text-sm text-muted-foreground">Belum diunggah.</span>
               )}
               <span id={petunjukId} className="w-full text-sm text-muted-foreground">PDF, JPG, atau PNG, maksimal 5 MB.</span>
               {berkas && (
                  <Button type="button" variant="outline" size="sm" disabled={membuka} onClick={buka}>
                     {membuka ? <Spinner /> : <EyeIcon aria-hidden />}
                     Lihat
                  </Button>
               )}
               {bisaUnggah && (
                  <>
                     <input
                        ref={fileRef}
                        type="file"
                        accept={TERIMA}
                        className="sr-only"
                        tabIndex={-1}
                        aria-hidden
                        onChange={(ev) => (pilihBerkas(ev.target.files?.[0]), (ev.target.value = ""))}
                     />
                     <Button
                        type="button"
                        size="sm"
                        variant={berkas ? "outline" : "default"}
                        disabled={sibuk}
                        aria-describedby={galat ? `${petunjukId} ${galatId}` : petunjukId}
                        aria-invalid={Boolean(galat) || undefined}
                        onClick={() => fileRef.current?.click()}
                     >
                        {kirim.isPending ? <Spinner /> : <FileUpIcon aria-hidden />}
                        {!berkas ? "Unggah" : syarat.boleh_perbaiki ? "Unggah ulang" : "Ganti berkas"}
                     </Button>
                  </>
               )}
            </div>
         )}

         {kirim.isPending && !tautan && (
            <div className="space-y-1">
               <p className="text-sm text-muted-foreground">
                  Mengunggah berkas{progresUnggah === null ? "…" : `: ${progresUnggah}%`}
               </p>
               <progress
                  aria-label="Progres unggah berkas"
                  className="h-2 w-full accent-primary"
                  value={progresUnggah ?? undefined}
                  max={100}
               />
            </div>
         )}

         {berkas && !terkunci && (
            <Button
               type="button"
               variant="ghost"
               size="sm"
               className="text-destructive hover:text-destructive"
               disabled={sibuk}
               onClick={() => (setGalatLokal(null), hapus.mutate({ path: `/${idPendaftar}/berkas/${syarat.id}`, method: "DELETE" }))}
            >
               {hapus.isPending ? <Spinner /> : <Trash2Icon aria-hidden />}
               Hapus {tautan ? "tautan" : "berkas"}
            </Button>
         )}

         {galat && (
            <p id={galatId} role="alert" className="text-sm text-destructive">
               {galat}
            </p>
         )}
      </li>
   );
}

export default function BerkasForm({
   idPendaftar,
   terkunci,
   final = false,
   onLanjut,
}: {
   idPendaftar: string;
   terkunci: boolean;
   final?: boolean;
   onLanjut?: () => void;
}) {
   const query = useBerkas(idPendaftar);

   if (query.isPending) return <Skeleton className="h-64 w-full rounded-2xl" />;
   if (query.isError) return <QueryError onRetry={() => query.refetch()} />;

   const daftar = query.data;
   const kurang = daftar.filter((d) => d.wajib === "IYA" && !d.berkas).length;

   return (
      <div className="space-y-5">
         {daftar.length === 0 ? (
            <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
               Tidak ada berkas administrasi yang perlu diunggah untuk periode ini.
            </p>
         ) : (
            <>
               <p className="text-sm text-muted-foreground">
                  Unggah hasil pindaian yang jelas dan terbaca. Setiap berkas langsung tersimpan setelah diunggah.
               </p>
               <ul className="space-y-3">
                  {daftar.map((d) => (
                     <BarisBerkas key={d.id} idPendaftar={idPendaftar} syarat={d} terkunci={terkunci} final={final} />
                  ))}
               </ul>
               {kurang > 0 && !terkunci && (
                  <FormAlert message={`${kurang} berkas wajib belum diunggah. Lengkapi dulu sebelum lanjut ke data keluarga.`} />
               )}
            </>
         )}
         {onLanjut && (
            <Button type="button" variant="outline" onClick={onLanjut} disabled={!terkunci && kurang > 0}>
               Lanjut ke data keluarga
            </Button>
         )}
      </div>
   );
}
