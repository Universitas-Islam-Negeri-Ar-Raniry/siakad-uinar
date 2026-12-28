import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { rentangMinggu } from "../../utils";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

type Seri = { kunci: string; label: string; warna: string };

type Props = { data: ({ label: string } & Record<string, string | number>)[]; seri: Seri[]; mingguan?: boolean };

/** Grafik garis multi-seri; legenda di atas. */
export function Garis({ data, seri, mingguan = false }: Readonly<Props>) {
   if (data.length === 0) return <p className="text-muted-foreground text-sm">Belum ada data.</p>;
   const config = Object.fromEntries(seri.map((s) => [s.kunci, { label: s.label, color: s.warna }])) satisfies ChartConfig;

   return (
      <div className="flex flex-col gap-3">
         <ul className="flex flex-wrap items-center justify-center gap-4 text-sm">
            {seri.map((s) => (
               <li key={s.kunci} className="flex items-center gap-1.5">
                  <span className="h-0.5 w-4 rounded-full" style={{ backgroundColor: s.warna }} aria-hidden="true" />
                  {s.label}
               </li>
            ))}
         </ul>
         <ChartContainer config={config} className="aspect-auto h-72 w-full">
            <LineChart data={data} margin={{ left: 4, right: 12, top: 8 }}>
               <CartesianGrid vertical={false} />
               <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={24} />
               <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={40} />
               <ChartTooltip
                  content={
                     <ChartTooltipContent
                        labelFormatter={(label, payload) => {
                           const ember = payload?.[0]?.payload?.ember;
                           return mingguan && typeof ember === "string" ? `${label} (${rentangMinggu(ember)})` : label;
                        }}
                     />
                  }
               />
               {seri.map((s) => (
                  <Line
                     key={s.kunci}
                     dataKey={s.kunci}
                     type="monotone"
                     stroke={`var(--color-${s.kunci})`}
                     strokeWidth={2}
                     dot={data.length <= 31}
                  />
               ))}
            </LineChart>
         </ChartContainer>
      </div>
   );
}
