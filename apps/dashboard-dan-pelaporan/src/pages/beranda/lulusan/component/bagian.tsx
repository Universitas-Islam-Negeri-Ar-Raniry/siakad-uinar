import type { LucideIcon } from "lucide-react";
import { Lightbulb } from "lucide-react";
import type { ReactNode } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import Arah from "../../component/arah";
import { formatDesimal, persenPerubahan } from "../../utils";

export function KotakIkon({ ikon: Ikon }: Readonly<{ ikon: LucideIcon }>) {
   return (
      <span className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-500 dark:bg-blue-400/15 dark:text-blue-300">
         <Ikon className="size-7" aria-hidden="true" />
      </span>
   );
}

export function AngkaUtama({ ikon, angka, children }: Readonly<{ ikon: LucideIcon; angka: string; children: ReactNode }>) {
   return (
      <div className="flex items-center gap-3">
         <KotakIkon ikon={ikon} />
         <div className="min-w-0">
            <p className="text-2xl font-semibold tabular-nums">{angka}</p>
            <div className="text-muted-foreground text-xs">{children}</div>
         </div>
      </div>
   );
}

type PerubahanProps = { nilai: number; lalu: number | null; format: (nilai: number) => string; turunBaik?: boolean };

export function PerubahanPeriode({ nilai, lalu, format, turunBaik }: Readonly<PerubahanProps>) {
   const persen = persenPerubahan(nilai, lalu);
   if (persen === null || lalu === null) return <p>Belum ada pembanding dari periode lalu</p>;

   return (
      <Tooltip>
         <TooltipTrigger asChild>
            <p className="w-fit">
               <Arah selisih={persen} turunBaik={turunBaik}>
                  {formatDesimal(Math.abs(persen), Number.isInteger(persen) ? 0 : 2)}%
               </Arah>{" "}
               dari periode lalu
            </p>
         </TooltipTrigger>
         <TooltipContent>Periode lalu: {format(lalu)}</TooltipContent>
      </Tooltip>
   );
}

export function CatatanKaki({ isi }: Readonly<{ isi: string[] }>) {
   return (
      <div className="text-muted-foreground mt-auto flex flex-col gap-2 border-t pt-4 text-xs">
         {isi.map((teks) => (
            <p key={teks} className="flex gap-2">
               <Lightbulb className="text-kategori-2 size-4 shrink-0" aria-hidden="true" />
               {teks}
            </p>
         ))}
      </div>
   );
}
