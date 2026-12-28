import { useEffect, useId, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2Icon, ClockIcon, FileUpIcon, XCircleIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import FormAlert from "@/components/auth/form-alert";
import { lihatFoto, pesanGalat, qkPortal, useKirimFoto } from "@/lib/portal/api";
import type { PasFoto as PasFotoType } from "@/lib/portal/types";

export default function PasFoto({
   idPendaftar,
   foto,
   final,
}: {
   idPendaftar: string;
   foto: PasFotoType | null;
   final: boolean;
}) {
   const ref = useRef<HTMLInputElement>(null);
   const petunjukId = useId();
   const galatId = useId();
   const kirim = useKirimFoto(idPendaftar);
   const [galat, setGalat] = useState<string | null>(null);
   const [progresUnggah, setProgresUnggah] = useState<number | null>(null);
   const pratinjau = useQuery({
      queryKey: [...qkPortal.foto(idPendaftar), foto?.diperbarui ?? null],
      queryFn: () => lihatFoto(idPendaftar),
      enabled: Boolean(foto?.ada),
      staleTime: Infinity,
      gcTime: 0,
   });
   const pesanGalatUnggah = galat ?? (kirim.isError ? pesanGalat(kirim.error) : pratinjau.isError ? pesanGalat(pratinjau.error) : null);
   const url = foto?.ada ? (pratinjau.data ?? null) : null;
   const memuat = Boolean(foto?.ada) && pratinjau.isPending;

   useEffect(() => {
      const value = pratinjau.data;
      return () => {
         if (value) URL.revokeObjectURL(value);
      };
   }, [pratinjau.data]);

   const pilih = (file: File | undefined) => {
      setGalat(null);
      setProgresUnggah(null);
      if (!file) return;
      if (!["image/jpeg", "image/png"].includes(file.type)) return setGalat("Pas foto harus JPG atau PNG.");
      if (file.size > 2 * 1024 * 1024) return setGalat("Ukuran pas foto maksimal 2 MB.");
      setProgresUnggah(0);
      kirim.mutate({ file, onProgress: setProgresUnggah }, { onSettled: () => setProgresUnggah(null) });
   };

   const status = foto?.status_verifikasi ?? null;
   const bolehUnggah = !final || !foto?.ada || status === "TIDAK_VALID";

   return (
      <section className="rounded-2xl border p-4">
         <div className="flex flex-col gap-4 sm:flex-row">
            <div className="size-32 shrink-0 overflow-hidden rounded-xl border bg-muted">
               {memuat ? (
                  <Skeleton className="size-full" />
               ) : url ? (
                  <img src={url} alt="Pas foto pendaftar" className="size-full object-cover" />
               ) : (
                  <div className="flex size-full items-center justify-center text-center text-xs text-muted-foreground">Belum ada pas foto</div>
               )}
            </div>
            <div className="flex flex-1 flex-col gap-3">
               <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-medium">Pas foto</h3>
                  {status === "VALID" && (
                     <Badge variant="default"><CheckCircle2Icon /> Valid</Badge>
                  )}
                  {status === "MENUNGGU" && (
                     <Badge variant="outline"><ClockIcon /> Menunggu verifikasi</Badge>
                  )}
                  {status === "TIDAK_VALID" && (
                     <Badge variant="destructive"><XCircleIcon /> Tidak valid</Badge>
                  )}
               </div>
               {status === "TIDAK_VALID" && foto?.catatan_verifikasi && (
                  <p className="text-sm text-destructive">Catatan: {foto.catatan_verifikasi}</p>
               )}
               <p id={petunjukId} className="text-sm text-muted-foreground">JPG atau PNG, maksimal 2 MB.</p>
               <input
                  ref={ref}
                  type="file"
                  accept="image/jpeg,image/png"
                  className="sr-only"
                  tabIndex={-1}
                  aria-hidden
                  onChange={(event) => (pilih(event.target.files?.[0]), (event.target.value = ""))}
               />
               {bolehUnggah && (
                  <Button
                     type="button"
                     variant={foto?.ada ? "outline" : "default"}
                     disabled={kirim.isPending}
                     aria-describedby={pesanGalatUnggah ? `${petunjukId} ${galatId}` : petunjukId}
                     aria-invalid={Boolean(pesanGalatUnggah) || undefined}
                     onClick={() => ref.current?.click()}
                  >
                     {kirim.isPending ? <Spinner /> : <FileUpIcon />}
                     {foto?.ada ? "Ganti pas foto" : "Unggah pas foto"}
                  </Button>
               )}
               {kirim.isPending && (
                  <div className="space-y-1">
                     <p className="text-sm text-muted-foreground">
                        Mengunggah pas foto{progresUnggah === null ? "…" : `: ${progresUnggah}%`}
                     </p>
                     <progress
                        aria-label="Progres unggah pas foto"
                        className="h-2 w-full accent-primary"
                        value={progresUnggah ?? undefined}
                        max={100}
                     />
                  </div>
               )}
               <div id={galatId}>
                  <FormAlert message={pesanGalatUnggah} />
               </div>
            </div>
         </div>
      </section>
   );
}
