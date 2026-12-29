import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp } from "lucide-react";
import type { ReactNode } from "react";

type Props = {
   /** Positif berarti naik, negatif berarti turun. */
   selisih: number;
   /** Untuk nilai yang makin kecil makin baik, misalnya masa studi. */
   turunBaik?: boolean;
   children: ReactNode;
};

/** Panah naik atau turun; hijau bila membaik dan merah bila memburuk. */
export default function Arah({ selisih, turunBaik = false, children }: Readonly<Props>) {
   if (selisih === 0) return <span className="text-muted-foreground tabular-nums">{children}</span>;

   const turun = selisih < 0;
   const Panah = turun ? ArrowDown : ArrowUp;

   return (
      <span
         className={cn(
            "inline-flex items-center gap-0.5 align-bottom font-medium tabular-nums",
            turun === turunBaik ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400",
         )}
      >
         <Panah className="size-3.5" aria-hidden="true" />
         <span className="sr-only">{turun ? "turun" : "naik"}</span>
         {children}
      </span>
   );
}
