import type { ReactNode } from "react";

/** Baris label dan isi yang dipisahkan garis tipis. Cocok untuk isi yang panjang. */
export function DaftarBaris({ baris }: { baris: Array<[label: string, isi: ReactNode]> }) {
   return (
      <dl className="divide-y border-y">
         {baris.map(([label, isi]) => (
            <div key={label} className="grid gap-1 py-3 md:grid-cols-[13rem_1fr] md:gap-4">
               <dt className="text-muted-foreground">{label}</dt>
               <dd className="min-w-0">{isi}</dd>
            </div>
         ))}
      </dl>
   );
}
