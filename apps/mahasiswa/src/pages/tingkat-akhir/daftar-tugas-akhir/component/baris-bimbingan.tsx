import { BukaBerkasButton } from "@/components/buka-berkas-button";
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
import { formatTanggalID, isSafeUrl, joinNullable } from "@/lib/utils";
import { Check, Clock, Eye, Pencil, Trash2, X } from "lucide-react";
import type { Bimbingan } from "../utils";

/** Warna dan istilahnya sama dengan aplikasi akademik. */
const tampilan = {
   MENUNGGU: {
      label: "Menunggu diperiksa",
      icon: Clock,
      className: "border-amber-200 bg-amber-100 text-amber-800 hover:bg-amber-100",
   },
   TOLAK: { label: "Ditolak", icon: X, className: "border-red-200 bg-red-100 text-red-700 hover:bg-red-100" },
   SETUJU: {
      label: "Disetujui",
      icon: Check,
      className: "border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100",
   },
} as const;

type Props = Readonly<{
   data: Bimbingan;
   urlLampiran: string;
   menghapus: boolean;
   onUbah: () => void;
   onHapus: () => void;
}>;

export function BarisBimbingan({ data, urlLampiran, menghapus, onUbah, onHapus }: Props) {
   const { label, icon: Icon, className } = tampilan[data.status];

   return (
      <li className="flex flex-col gap-3 p-3 md:flex-row md:items-start md:justify-between">
         <div className="min-w-0 space-y-1 text-sm">
            <p className="flex flex-wrap items-center gap-2 font-medium wrap-anywhere">
               {data.topik}
               <Badge className={className}>
                  <Icon aria-hidden="true" /> {label}
               </Badge>
            </p>
            <p className="text-muted-foreground wrap-anywhere">
               {formatTanggalID(data.tanggal)}, {joinNullable(data.pembimbing.nip, data.pembimbing.nama)}
            </p>
            {data.deskripsi && <p className="whitespace-pre-line wrap-anywhere">{data.deskripsi}</p>}
            {isSafeUrl(data.link_pendukung) && (
               <a
                  href={data.link_pendukung}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline underline-offset-4 wrap-anywhere"
               >
                  {data.link_pendukung}
               </a>
            )}
            {data.catatan && <p className="whitespace-pre-line wrap-anywhere">Catatan pemeriksa: {data.catatan}</p>}
         </div>
         <div className="flex shrink-0 flex-wrap gap-2">
            {data.ada_lampiran && (
               <BukaBerkasButton
                  url={urlLampiran}
                  label="Lihat lampiran"
                  icon={Eye}
                  size="sm"
                  aria-label={`Lihat lampiran ${data.topik}`}
                  judulGagal="Lampiran gagal dibuka"
                  pesanGagal="Lampiran gagal dibuka."
                  disabled={menghapus}
               />
            )}
            {data.boleh_ubah && (
               <>
                  <Button size="sm" variant="outline" aria-label={`Ubah ${data.topik}`} disabled={menghapus} onClick={onUbah}>
                     <Pencil aria-hidden="true" /> Ubah
                  </Button>
                  <AlertDialog>
                     <AlertDialogTrigger asChild>
                        <Button size="sm" variant="outline" aria-label={`Hapus ${data.topik}`} disabled={menghapus}>
                           <Trash2 aria-hidden="true" /> Hapus
                        </Button>
                     </AlertDialogTrigger>
                     <AlertDialogContent>
                        <AlertDialogHeader>
                           <AlertDialogTitle>Hapus catatan bimbingan?</AlertDialogTitle>
                           <AlertDialogDescription className="wrap-anywhere">
                              Catatan "{data.topik}" beserta lampirannya akan dihapus dan tidak bisa dikembalikan.
                           </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                           <AlertDialogCancel>Batal</AlertDialogCancel>
                           <AlertDialogAction onClick={onHapus}>Hapus</AlertDialogAction>
                        </AlertDialogFooter>
                     </AlertDialogContent>
                  </AlertDialog>
               </>
            )}
         </div>
      </li>
   );
}
