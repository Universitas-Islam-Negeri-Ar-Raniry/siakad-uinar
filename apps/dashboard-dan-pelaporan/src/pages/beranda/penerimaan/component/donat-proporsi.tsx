import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { formatAngka } from "../../utils";
import { persenBulat, susunBusur, type Irisan } from "../utils";

type Props = {
   judul: string;
   irisan: Irisan[];
   /** Letak irisan terbesar, dalam persen keliling searah jarum jam dari atas: 50 di bawah, 75 di kiri. */
   pusat?: number;
};

const JARI = 32;
/** Label di samping butuh jarak lebih karena tulisannya melebar. */
const JARI_LABEL = { x: 48, y: 45 };
/** Irisan yang lebih kecil dari ini tidak diberi label supaya tidak bertumpuk; angkanya tetap ada di daftar dan tooltip. */
const LABEL_MINIMAL = 2;

export default function DonatProporsi({ judul, irisan, pusat = 50 }: Readonly<Props>) {
   const total = irisan.reduce((hasil, { jumlah }) => hasil + jumlah, 0);
   const busur = susunBusur(irisan, pusat);
   const teks = busur.map(({ nama, jumlah }) => `${nama}: ${formatAngka(jumlah)} (${persenBulat(jumlah, total)})`);

   return (
      <div role="img" aria-label={`${judul}. ${teks.join("; ")}.`} className="mx-auto w-full max-w-70">
         <svg viewBox="0 0 120 100" className="w-full">
            {busur.map(({ id, nama, jumlah, warna, mulai, panjang }) => {
               const jeda = busur.length > 1 ? Math.min(0.8, panjang / 2) : 0;
               const sudut = ((mulai + panjang / 2) / 50) * Math.PI;
               return (
                  <Tooltip key={id}>
                     <TooltipTrigger asChild>
                        <g className="transition-opacity hover:opacity-80">
                           <circle
                              cx="60"
                              cy="50"
                              r={JARI}
                              fill="none"
                              pathLength={100}
                              stroke={warna}
                              strokeWidth="14"
                              strokeDasharray={`${panjang - jeda} ${100 - panjang + jeda}`}
                              strokeDashoffset={-jeda / 2}
                              transform={`rotate(${mulai * 3.6 - 90} 60 50)`}
                              pointerEvents="stroke"
                           />
                           {panjang >= LABEL_MINIMAL && (
                              <text
                                 x={60 + JARI_LABEL.x * Math.sin(sudut)}
                                 y={50 - JARI_LABEL.y * Math.cos(sudut)}
                                 textAnchor="middle"
                                 dominantBaseline="central"
                                 className={cn(
                                    "fill-foreground text-[6px] font-semibold",
                                    busur.length === 1 && "fill-blue-600 dark:fill-blue-400",
                                 )}
                              >
                                 {persenBulat(jumlah, total)}
                              </text>
                           )}
                        </g>
                     </TooltipTrigger>
                     <TooltipContent className="pointer-events-none">
                        {nama}: {formatAngka(jumlah)} dari {formatAngka(total)} ({persenBulat(jumlah, total)})
                     </TooltipContent>
                  </Tooltip>
               );
            })}
         </svg>
      </div>
   );
}
