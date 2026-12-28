import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatNumber, formatTanggalID } from "@/lib/utils";
import type { PermintaanHarian } from "../utils";

// Urutan dari atas ke bawah tumpukan.
const seri = [
   { kunci: "galat", label: "Galat server", warna: "bg-[#ec4647] dark:bg-[#d93a3f]" },
   { kunci: "ditolak", label: "Ditolak", warna: "bg-[#f2a600] dark:bg-[#d28e05]" },
   { kunci: "berhasil", label: "Berhasil", warna: "bg-[#257de0] dark:bg-[#338ced]" },
] as const;

const legenda = seri.toReversed();

// Dibulatkan supaya label tujuh batang tidak berdempetan di ponsel; angka tepatnya ada di tooltip.
const angkaRingkas = (nilai: number) =>
   new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: nilai < 10_000 ? 1 : 0 }).format(nilai);

const jumlahHari = (hari: PermintaanHarian) => hari.berhasil + hari.ditolak + hari.galat;

export default function GrafikPermintaan({ data }: { data: PermintaanHarian[] }) {
   const terbanyak = Math.max(...data.map(jumlahHari));

   return (
      <Card className="h-full">
         <CardHeader>
            <CardTitle>Permintaan API</CardTitle>
            <CardDescription>Jumlah per hari, 7 hari terakhir</CardDescription>
         </CardHeader>
         <CardContent className="flex flex-1 flex-col gap-4">
            {terbanyak === 0 ? (
               <p className="flex min-h-52 flex-1 items-center justify-center text-center text-muted-foreground">
                  Belum ada permintaan API dalam 7 hari terakhir.
               </p>
            ) : (
               <>
                  <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                     {legenda.map(({ kunci, label, warna }) => (
                        <li key={kunci} className="flex items-center gap-1.5">
                           <span className={`size-2.5 rounded-xs ${warna}`} aria-hidden />
                           {label}
                        </li>
                     ))}
                  </ul>
                  <ul className="grid min-h-52 flex-1 grid-cols-7 gap-1 sm:gap-2">
                     {data.map((hari) => (
                        <BatangHari key={hari.tanggal} hari={hari} terbanyak={terbanyak} />
                     ))}
                  </ul>
               </>
            )}
         </CardContent>
      </Card>
   );
}

function BatangHari({ hari, terbanyak }: { hari: PermintaanHarian; terbanyak: number }) {
   const total = jumlahHari(hari);
   const tanggal = formatTanggalID(hari.tanggal, "EEEE, dd MMMM");
   const rincian = legenda.map(({ kunci, label }) => `${label} ${formatNumber(hari[kunci])}`).join(", ");

   return (
      <li className="flex">
         <Tooltip>
            <TooltipTrigger asChild>
               <button
                  type="button"
                  aria-label={`${tanggal}: ${rincian}`}
                  className="flex w-full cursor-default flex-col items-center gap-1 rounded-lg outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
               >
                  <span className="flex w-full flex-1 flex-col items-center justify-end border-b">
                     <span className="text-xs whitespace-nowrap tabular-nums">{angkaRingkas(total)}</span>
                     <span className="relative w-full flex-1">
                        <span
                           className="absolute inset-x-0 bottom-0 mx-auto flex w-full max-w-6 flex-col gap-0.5 overflow-hidden rounded-t-sm"
                           style={{ height: `${(total / terbanyak) * 100}%` }}
                        >
                           {seri.map(
                              ({ kunci, warna }) =>
                                 hari[kunci] > 0 && (
                                    <span key={kunci} className={`min-h-0.5 basis-0 ${warna}`} style={{ flexGrow: hari[kunci] }} />
                                 ),
                           )}
                        </span>
                     </span>
                  </span>
                  <span className="flex flex-col text-xs text-muted-foreground sm:flex-row sm:gap-1">
                     <span>{formatTanggalID(hari.tanggal, "dd")}</span>
                     <span>{formatTanggalID(hari.tanggal, "MMM")}</span>
                  </span>
               </button>
            </TooltipTrigger>
            <TooltipContent>
               <div className="space-y-1">
                  <p className="font-medium">{tanggal}</p>
                  {legenda.map(({ kunci, label }) => (
                     <p key={kunci} className="flex justify-between gap-4 tabular-nums">
                        <span>{label}</span>
                        <span>{formatNumber(hari[kunci])}</span>
                     </p>
                  ))}
               </div>
            </TooltipContent>
         </Tooltip>
      </li>
   );
}
