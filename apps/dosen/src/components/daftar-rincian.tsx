import type { ReactNode } from "react";

/** Pasangan label dan nilai. Nilai kosong ditampilkan sebagai tanda hubung. */
export function DaftarRincian({ rincian }: { rincian: Array<[label: string, nilai: ReactNode]> }) {
   return (
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
         {rincian.map(([label, nilai]) => (
            <div key={label} className="space-y-0.5">
               <dt className="text-sm text-muted-foreground">{label}</dt>
               <dd className="font-medium wrap-break-word">{nilai ?? "-"}</dd>
            </div>
         ))}
      </dl>
   );
}
