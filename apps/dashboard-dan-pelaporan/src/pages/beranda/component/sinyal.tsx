import { cn } from "@/lib/utils";

const TINGGI = ["h-1/3", "h-2/3", "h-full"];

/** Tiga batang seperti kekuatan sinyal. Hanya hiasan: nama tingkat selalu tertulis di sebelahnya. */
export default function Sinyal({ level, warna, className }: Readonly<{ level: number; warna: string; className?: string }>) {
   return (
      <span className={cn("flex h-5 w-6 shrink-0 items-end gap-0.5", className)} aria-hidden="true">
         {TINGGI.map((tinggi, i) => (
            <span key={tinggi} className={cn("flex-1 rounded-xs", tinggi, i < level ? warna : "bg-muted-foreground/25")} />
         ))}
      </span>
   );
}
