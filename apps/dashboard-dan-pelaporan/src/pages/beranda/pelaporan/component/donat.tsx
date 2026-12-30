import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { teksPersen } from "../utils";

type Props = { persen: number; label: string; rincian: string; warna?: string; className?: string };

/** Cincin penuh pada 100%; persentase di atas 100 tetap tertulis apa adanya. */
export default function Donat({ persen, label, rincian, warna = "stroke-kategori-2", className }: Readonly<Props>) {
   const teks = teksPersen(persen);

   return (
      <Tooltip>
         <TooltipTrigger asChild>
            <div className={cn("relative mx-auto size-52", className)} role="img" aria-label={`${label}: ${teks}. ${rincian}`}>
               <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden="true">
                  <circle cx="50" cy="50" r="42" fill="none" strokeWidth="14" className="stroke-muted" />
                  {persen > 0 && (
                     <circle
                        cx="50"
                        cy="50"
                        r="42"
                        fill="none"
                        pathLength={100}
                        strokeWidth="14"
                        strokeDasharray={`${Math.min(persen, 100)} 100`}
                        className={warna}
                     />
                  )}
               </svg>
               <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-semibold tabular-nums">{teks}</span>
                  <span className="text-muted-foreground">{label}</span>
               </div>
            </div>
         </TooltipTrigger>
         <TooltipContent className="pointer-events-none">{rincian}</TooltipContent>
      </Tooltip>
   );
}
