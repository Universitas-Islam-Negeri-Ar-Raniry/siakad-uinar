import { cn } from "@/lib/utils";
import { formatAngka } from "../../utils";

type Sel = { jumlah?: number; persen: number | null };
type Props = { rows: { label: string; sel: Sel[] }[]; cols: string[] };

/**
 * Satu rona (`--chart-3`) dicampur ke `--card` (latar opak, bukan transparan). Kontras teks dihitung di tema
 * terang dan gelap: teks `foreground` sampai kekuatan 86%, hitam mulai 87% (terendah ±4.5:1).
 */
export function Heatmap({ rows, cols }: Readonly<Props>) {
   if (rows.length === 0) return <p className="text-muted-foreground text-sm">Belum ada data.</p>;

   return (
      <div className="overflow-x-auto">
         <table className="w-full border-separate border-spacing-0.5 text-sm">
            <thead>
               <tr>
                  <th scope="col" className="sr-only">
                     Baris
                  </th>
                  {cols.map((col) => (
                     <th key={col} scope="col" className="text-muted-foreground px-2 py-1 text-xs font-medium">
                        {col}
                     </th>
                  ))}
               </tr>
            </thead>
            <tbody>
               {rows.map((row) => (
                  <tr key={row.label}>
                     <th scope="row" className="max-w-40 truncate pr-2 text-left font-medium" title={row.label}>
                        {row.label}
                     </th>
                     {row.sel.map((sel, i) => {
                        const kekuatan = Math.min(1, Math.max(0, (sel.persen ?? 0) / 100));
                        return (
                           <td
                              key={cols[i] ?? i}
                              className={cn(
                                 "rounded-sm px-2 py-1.5 text-center tabular-nums",
                                 kekuatan >= 0.87 ? "text-black" : "text-foreground",
                              )}
                              style={{
                                 backgroundColor: `color-mix(in oklab, var(--chart-3) ${Math.round(kekuatan * 100)}%, var(--card))`,
                              }}
                              title={`${sel.jumlah === undefined ? "" : `${formatAngka(sel.jumlah)} `}(${sel.persen === null ? "—" : `${sel.persen}%`})`}
                           >
                              {sel.persen === null ? "—" : `${sel.persen}%`}
                           </td>
                        );
                     })}
                  </tr>
               ))}
            </tbody>
         </table>
      </div>
   );
}
