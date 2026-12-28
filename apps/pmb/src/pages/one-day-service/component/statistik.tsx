import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn, formatNumber } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { RotateCw } from "lucide-react";
import type { ParamsPeminat } from "../utils";
import { GRUP_KARTU, type Kartu, type RingkasanOds } from "./kartu";

type Props = Readonly<{
   ringkasan: Partial<RingkasanOds>;
   memuat: boolean;
   gagal: boolean;
   onMuatUlang: () => void;
   params: ParamsPeminat;
   onPilih: (kartu: Kartu, aktif: boolean) => void;
}>;

/** Kartu dianggap aktif bila filternya sedang terpasang di tabel calon peminat. */
const sedangAktif = (kartu: Kartu, params: ParamsPeminat) =>
   kartu.filter !== undefined && Object.entries(kartu.filter).every(([k, v]) => params[k as keyof ParamsPeminat] === v);

function BarisStatistik({
   kartu,
   jumlah,
   aktif,
   onPilih,
}: Readonly<{ kartu: Kartu; jumlah: number | null; aktif: boolean; onPilih: () => void }>) {
   const { Ikon } = kartu;
   return (
      <Tooltip>
         <TooltipTrigger asChild>
            <button
               type="button"
               aria-pressed={kartu.filter ? aktif : undefined}
               onClick={onPilih}
               className={cn(
                  "flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  aktif && "bg-primary/10 hover:bg-primary/15",
               )}
            >
               <span className={cn("flex size-8 shrink-0 items-center justify-center rounded-md", kartu.warna)}>
                  <Ikon className="size-4" aria-hidden />
               </span>
               <span className="min-w-0 flex-1 text-sm">{kartu.label}</span>
               <span className={cn("text-base font-semibold tabular-nums", !jumlah && "text-muted-foreground")}>
                  {jumlah === null ? "–" : formatNumber(jumlah)}
               </span>
            </button>
         </TooltipTrigger>
         <TooltipContent>{kartu.keterangan}</TooltipContent>
      </Tooltip>
   );
}

/** Daftar statistik per grup dalam satu card. Klik baris membuka tahapannya; baris calon peminat sekaligus menyaring tabel. */
export default function Statistik({ ringkasan, memuat, gagal, onMuatUlang, params, onPilih }: Props) {
   if (gagal) {
      return (
         <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm">
            <span>Statistik calon peminat gagal dimuat.</span>
            <Button size="sm" variant="outline" onClick={onMuatUlang}>
               <RotateCw aria-hidden /> Muat ulang
            </Button>
         </div>
      );
   }

   const isi = (
      <Card className="rounded-xl shadow-sm">
         <CardContent className="grid gap-6 lg:grid-cols-3 lg:gap-0 lg:divide-x">
            {GRUP_KARTU.map(({ judul, kartu }) => (
               <section key={judul} aria-label={judul} className="min-w-0 lg:px-4 lg:first:pl-0 lg:last:pr-0">
                  <h2 className="px-2 pb-2 text-sm font-medium text-muted-foreground">{judul}</h2>
                  <ul className="divide-y">
                     {kartu.map((k) => {
                        const aktif = sedangAktif(k, params);
                        return (
                           <li key={k.kunci ?? k.label} className="py-0.5">
                              <BarisStatistik
                                 kartu={k}
                                 jumlah={k.kunci ? (ringkasan[k.kunci] ?? 0) : null}
                                 aktif={aktif}
                                 onPilih={() => onPilih(k, aktif)}
                              />
                           </li>
                        );
                     })}
                  </ul>
               </section>
            ))}
         </CardContent>
      </Card>
   );

   return (
      <Skeleton loading={memuat} name="one_day_service_statistik" select="viewport" fixture={isi}>
         {isi}
      </Skeleton>
   );
}
