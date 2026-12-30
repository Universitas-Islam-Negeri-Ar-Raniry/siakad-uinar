import { TableRow } from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type { ReactNode } from "react";

type Props = { judul: string; isi: string; children: ReactNode; tanpaSkeleton?: boolean };

/** Baris tabel yang menampilkan ringkasannya saat ditunjuk. */
export default function BarisTooltip({ judul, isi, children, tanpaSkeleton }: Readonly<Props>) {
   return (
      <Tooltip>
         <TooltipTrigger asChild>
            <TableRow className="tabular-nums" data-tanpa-skeleton={tanpaSkeleton || undefined}>
               {children}
            </TableRow>
         </TooltipTrigger>
         <TooltipContent className="pointer-events-none flex-col items-start gap-0.5">
            <span className="font-medium">{judul}</span>
            <span>{isi}</span>
         </TooltipContent>
      </Tooltip>
   );
}
