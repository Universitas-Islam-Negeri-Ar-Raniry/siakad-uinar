import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { formatAngka } from "../../utils";

type Seri = { kunci: string; label: string; warna: string };
type Baris = { label: string } & Record<string, string | number>;

type Props = {
   data: Baris[];
   /** Seri digambar berdampingan per kategori, urutan tetap (warna mengikuti seri, bukan peringkat). */
   seri: Seri[];
};

/** Tinggi per kategori (px): cukup untuk 3 bar tipis + jarak antarkelompok. */
const TINGGI_BARIS = 44;

/** Bar horizontal berkelompok; tinggi mengikuti jumlah kategori agar label panjang (nama prodi) tetap terbaca. */
export function BarKelompokHorizontal({ data, seri }: Readonly<Props>) {
   if (data.length === 0) return <p className="text-muted-foreground text-sm">Belum ada data.</p>;
   const config = Object.fromEntries(seri.map((s) => [s.kunci, { label: s.label, color: s.warna }])) satisfies ChartConfig;

   return (
      <div className="flex flex-col gap-3">
         <ChartContainer config={config} className="aspect-auto w-full" style={{ height: data.length * TINGGI_BARIS + 32 }}>
            <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }} barCategoryGap="20%" barGap={2}>
               <CartesianGrid horizontal={false} />
               <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
               <YAxis
                  type="category"
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                  width={180}
                  tickFormatter={(v: string) => (v.length > 26 ? `${v.slice(0, 25)}…` : v)}
               />
               <ChartTooltip
                  cursor={{ fill: "var(--muted)", opacity: 0.5 }}
                  content={({ active, payload }) => {
                     const baris = payload?.[0]?.payload as Baris | undefined;
                     if (!active || !baris) return null;
                     return (
                        <div className="bg-background grid min-w-44 gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs shadow-xl">
                           <p className="font-medium">{baris.label}</p>
                           {seri.map((s) => (
                              <div key={s.kunci} className="flex items-center gap-2">
                                 <span className="size-2.5 shrink-0 rounded-sm" style={{ backgroundColor: s.warna }} aria-hidden="true" />
                                 <span className="text-muted-foreground flex-1">{s.label}</span>
                                 <span className="font-medium tabular-nums">{formatAngka(Number(baris[s.kunci]))}</span>
                              </div>
                           ))}
                        </div>
                     );
                  }}
               />
               {seri.map((s) => (
                  <Bar key={s.kunci} dataKey={s.kunci} fill={s.warna} radius={[0, 4, 4, 0]} />
               ))}
            </BarChart>
         </ChartContainer>
         <ul className="flex flex-wrap items-center justify-center gap-4 text-sm">
            {seri.map((s) => (
               <li key={s.kunci} className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: s.warna }} aria-hidden="true" />
                  {s.label}
               </li>
            ))}
         </ul>
      </div>
   );
}
