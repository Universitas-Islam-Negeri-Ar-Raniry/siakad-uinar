import type { ReactNode } from "react";

type Props = { label: string; nilai: string; keterangan?: ReactNode };

export default function Angka({ label, nilai, keterangan }: Readonly<Props>) {
   return (
      <div className="flex min-w-0 flex-col gap-0.5">
         <dt className="text-muted-foreground text-sm">{label}</dt>
         <dd className="text-2xl font-semibold tabular-nums">{nilai}</dd>
         {keterangan && <dd className="text-muted-foreground text-xs">{keterangan}</dd>}
      </div>
   );
}
