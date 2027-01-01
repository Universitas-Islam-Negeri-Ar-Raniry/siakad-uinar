import { BukaBerkasButton } from "@/components/buka-berkas-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Check, Clock, Eye, Minus, Upload, X } from "lucide-react";
import { useRef } from "react";
import { EKSTENSI_SYARAT, type SyaratUjian } from "../utils";

/** Warna dan istilahnya sama dengan aplikasi akademik. */
const tampilan = {
   BELUM: { label: "Belum diunggah", icon: Minus, className: "border-border bg-muted text-muted-foreground hover:bg-muted" },
   MENUNGGU: {
      label: "Menunggu diperiksa",
      icon: Clock,
      className: "border-amber-200 bg-amber-100 text-amber-800 hover:bg-amber-100",
   },
   TOLAK: { label: "Perlu diperbaiki", icon: X, className: "border-red-200 bg-red-100 text-red-700 hover:bg-red-100" },
   SETUJU: { label: "Valid", icon: Check, className: "border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100" },
} as const;

type Props = Readonly<{
   syarat: SyaratUjian;
   urlBerkas: string;
   mengunggah: boolean;
   /** Benar selama ada unggahan yang berjalan, termasuk milik syarat lain. */
   terkunci: boolean;
   onUnggah: (berkas: File) => void;
}>;

export function BarisSyarat({ syarat, urlBerkas, mengunggah, terkunci, onUnggah }: Props) {
   const inputRef = useRef<HTMLInputElement>(null);
   const { label, icon: Icon, className } = tampilan[syarat.status];
   const labelUnggah = syarat.ada_berkas ? "Ganti berkas" : "Unggah berkas";

   return (
      <li className="flex flex-col gap-3 p-3 md:flex-row md:items-start md:justify-between">
         <div className="min-w-0 space-y-1">
            <p className="flex flex-wrap items-center gap-2 text-sm font-medium wrap-anywhere">
               {syarat.nama}
               <Badge className={className}>
                  <Icon aria-hidden="true" /> {label}
               </Badge>
            </p>
            {syarat.keterangan && <p className="text-muted-foreground text-sm wrap-anywhere">{syarat.keterangan}</p>}
            {syarat.catatan && <p className="text-sm whitespace-pre-line wrap-anywhere">Catatan pemeriksa: {syarat.catatan}</p>}
         </div>
         <div className="flex shrink-0 flex-wrap gap-2">
            {syarat.ada_berkas && (
               <BukaBerkasButton
                  url={urlBerkas}
                  label="Lihat berkas"
                  icon={Eye}
                  size="sm"
                  aria-label={`Lihat berkas ${syarat.nama}`}
                  judulGagal="Berkas gagal dibuka"
                  pesanGagal="Berkas gagal dibuka."
                  disabled={mengunggah}
               />
            )}
            {syarat.boleh_unggah && (
               <>
                  <Button
                     size="sm"
                     variant={syarat.ada_berkas ? "outline" : "default"}
                     aria-label={`${labelUnggah} ${syarat.nama}`}
                     disabled={terkunci}
                     onClick={() => inputRef.current?.click()}
                  >
                     {mengunggah ? <Spinner /> : <Upload aria-hidden="true" />}
                     {labelUnggah}
                  </Button>
                  <input
                     ref={inputRef}
                     type="file"
                     className="hidden"
                     aria-label={`Pilih berkas ${syarat.nama}`}
                     accept={EKSTENSI_SYARAT.map((item) => `.${item}`).join(",")}
                     onChange={(event) => {
                        const berkas = event.target.files?.[0];
                        // Dikosongkan agar berkas yang sama bisa dipilih lagi setelah gagal.
                        event.target.value = "";
                        if (berkas) onUnggah(berkas);
                     }}
                  />
               </>
            )}
         </div>
      </li>
   );
}
