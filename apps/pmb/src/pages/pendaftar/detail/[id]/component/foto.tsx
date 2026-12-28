import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FieldDescription, FieldLegend, FieldSet } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { queryClient } from "@/hooks/queryClient";
import { usePutMutation } from "@/hooks/use-put-mutation";
import { Skeleton } from "boneyard-js/react";
import { CircleCheck, CircleX, UserRound } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { endpoint, type PendaftarDetail } from "../../../utils";
import DialogTidakValid from "./dialog-tidak-valid";
import { invalidasiSetelahVerifikasiFoto } from "./invalidasi-foto";
import { useGambarFoto } from "./use-gambar-foto";

type StatusFoto = "MENUNGGU" | "VALID" | "TIDAK_VALID";
type BodyVerifikasi = { status: StatusFoto; catatan: string | null; diperbarui: string };
type GagalApi = { message?: string; errors?: Record<string, string> };

const STATUS: Record<StatusFoto, { label: string; variant: "default" | "destructive" | "outline" }> = {
   VALID: { label: "Valid", variant: "default" },
   TIDAK_VALID: { label: "Tidak valid", variant: "destructive" },
   MENUNGGU: { label: "Menunggu verifikasi", variant: "outline" },
};

const formatWaktu = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" });

/** Pas foto pendaftar dan verifikasinya; diverifikasi bersama berkas administrasi. */
export default function FotoPendaftar({ content }: Readonly<{ content: PendaftarDetail }>) {
   const foto = content.foto;
   const final = content.finalisasi_data === "IYA";
   const [dialogTerbuka, setDialogTerbuka] = useState(false);
   const gambar = useGambarFoto(content.id, foto?.ada ? foto.diperbarui : null);
   const verifikasi = usePutMutation<BodyVerifikasi>(`${endpoint}/foto/${content.id}/verifikasi`);

   const kirim = (status: StatusFoto, catatan: string | null = null) => {
      if (!foto?.diperbarui) return;
      verifikasi.mutate(
         { status, catatan, diperbarui: foto.diperbarui },
         {
            onSuccess: () => {
               toast.success(status === "VALID" ? "Pas foto ditandai valid." : "Pas foto ditandai tidak valid.");
               setDialogTerbuka(false);
               void invalidasiSetelahVerifikasiFoto(queryClient, content.id);
            },
            onError: (error) => {
               const gagal = error as GagalApi;
               toast.error(Object.values(gagal.errors ?? {})[0] ?? gagal.message ?? "Verifikasi gagal disimpan.");
               // Foto mungkin sudah diganti pendaftar: muat data terbaru.
               void invalidasiSetelahVerifikasiFoto(queryClient, content.id);
            },
         },
      );
   };

   return (
      <FieldSet className="rounded-lg border p-4">
         <FieldLegend>Pas Foto</FieldLegend>
         <FieldDescription>Dipakai di kartu peserta dan daftar hadir untuk mencocokkan wajah.</FieldDescription>
         <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <Skeleton loading={gambar.memuat} name="pendaftar_detail_foto">
               <div className="flex aspect-3/4 w-32 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted">
                  {gambar.url ? (
                     <img src={gambar.url} alt={`Pas foto ${content.nama_mahasiswa}`} className="size-full object-cover" />
                  ) : (
                     <div className="flex flex-col items-center gap-1 p-2 text-center text-xs text-muted-foreground">
                        <UserRound className="size-6" aria-hidden />
                        {gambar.gagal ? "Foto tidak tersedia" : "Belum diunggah"}
                     </div>
                  )}
               </div>
            </Skeleton>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
               <div className="flex flex-wrap items-center gap-2">
                  {foto?.status_verifikasi ? (
                     <Badge variant={STATUS[foto.status_verifikasi].variant}>{STATUS[foto.status_verifikasi].label}</Badge>
                  ) : (
                     <Badge variant="outline">Belum diunggah</Badge>
                  )}
                  {foto?.diperbarui && <span className="text-sm text-muted-foreground">Diunggah {formatWaktu.format(new Date(foto.diperbarui))}</span>}
               </div>
               {foto?.catatan_verifikasi && <p className="text-sm">Catatan: {foto.catatan_verifikasi}</p>}
               {foto?.diverifikasi_oleh && foto.diverifikasi_pada && (
                  <p className="text-xs text-muted-foreground">
                     Diverifikasi oleh {foto.diverifikasi_oleh} · {formatWaktu.format(new Date(foto.diverifikasi_pada))}
                  </p>
               )}
               {foto?.ada && (
                  <Tooltip>
                     <TooltipTrigger asChild>
                        {/* span agar tooltip tetap muncul saat tombol nonaktif */}
                        <span className="inline-flex w-fit gap-2">
                           <Button size="sm" disabled={!final || verifikasi.isPending || foto.status_verifikasi === "VALID"} onClick={() => kirim("VALID")}>
                              {verifikasi.isPending && !dialogTerbuka ? <Spinner /> : <CircleCheck />} Valid
                           </Button>
                           <Button size="sm" variant="destructive" disabled={!final || verifikasi.isPending} onClick={() => setDialogTerbuka(true)}>
                              <CircleX /> Tidak valid
                           </Button>
                        </span>
                     </TooltipTrigger>
                     {!final && <TooltipContent>Pendaftar belum finalisasi data.</TooltipContent>}
                  </Tooltip>
               )}
            </div>
         </div>
         <DialogTidakValid
            open={dialogTerbuka}
            onOpenChange={setDialogTerbuka}
            namaBerkas="Pas foto"
            isPending={verifikasi.isPending}
            onSubmit={(catatan) => kirim("TIDAK_VALID", catatan)}
         />
      </FieldSet>
   );
}
