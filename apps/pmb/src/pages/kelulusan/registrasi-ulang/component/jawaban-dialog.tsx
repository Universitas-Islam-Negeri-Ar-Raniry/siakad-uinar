import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { Skeleton } from "boneyard-js/react";
import { Eye, RotateCw } from "lucide-react";
import { useState } from "react";
import { endpoint, type JawabanAdmin, type RegistrasiUlangRow } from "../utils";

export function DaftarJawaban({ idPendaftar }: Readonly<{ idPendaftar: string }>) {
   const { content, isLoading, error, refetch } = useGetQueryDetail<JawabanAdmin[]>({ endpoint, id: `${idPendaftar}/jawaban`, options: { retry: false } });
   const jawaban = Array.isArray(content) ? content : [];

   if (error) {
      return (
         <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm">
            <span>Jawaban kuesioner gagal dimuat.</span>
            <Button size="sm" variant="outline" onClick={() => refetch()}>
               <RotateCw aria-hidden="true" />
               Muat ulang
            </Button>
         </div>
      );
   }

   return (
      <Skeleton loading={isLoading} name="kelulusan_registrasi_ulang_jawaban">
         {jawaban.length === 0 ? (
            <p className="text-sm text-muted-foreground">Periode ini tidak memakai kuesioner.</p>
         ) : (
            <ol className="max-h-[60vh] space-y-3 overflow-y-auto pr-1">
               {jawaban.map((q, i) => (
                  <li key={q.id} className="rounded-lg border p-3 text-sm">
                     <div className="font-medium">
                        <span className="text-muted-foreground tabular-nums">{i + 1}. </span>
                        {q.pertanyaan}
                     </div>
                     <div className={q.jawaban.length ? "mt-1 whitespace-pre-wrap" : "mt-1 text-muted-foreground"}>
                        {q.jawaban.length ? q.jawaban.join(", ") : "Tidak dijawab"}
                     </div>
                  </li>
               ))}
            </ol>
         )}
      </Skeleton>
   );
}

/** Jawaban kuesioner daftar ulang seorang pendaftar; dimuat saat dialog dibuka. */
export default function JawabanDialog({ row }: Readonly<{ row: RegistrasiUlangRow }>) {
   const [open, setOpen] = useState(false);

   return (
      <Dialog open={open} onOpenChange={setOpen}>
         <Tooltip>
            <TooltipTrigger asChild>
               <DialogTrigger asChild>
                  <Button variant="outline" size="icon" aria-label={`Lihat jawaban kuesioner ${row.nama_mahasiswa}`}>
                     <Eye aria-hidden="true" />
                  </Button>
               </DialogTrigger>
            </TooltipTrigger>
            <TooltipContent>Lihat jawaban kuesioner</TooltipContent>
         </Tooltip>
         <DialogContent className="sm:max-w-xl">
            <DialogHeader>
               <DialogTitle>Jawaban Kuesioner</DialogTitle>
               <DialogDescription>
                  <span className="font-mono">{row.kode_pendaftar}</span> · {row.nama_mahasiswa}
               </DialogDescription>
            </DialogHeader>
            {open ? <DaftarJawaban idPendaftar={row.id} /> : null}
         </DialogContent>
      </Dialog>
   );
}
