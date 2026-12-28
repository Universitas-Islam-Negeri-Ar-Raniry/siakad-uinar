import { Button } from "@/components/ui/button";
import { useState } from "react";
import type { StatistikData } from "../../types";
import { formatAngka, gabungProses, labelPembanding, persenWajar, teksPersen, type BarisProses } from "../../utils";
import { BarKelompok } from "../viz/bar-kelompok";
import { Kartu } from "./kartu";

type Tampilan = "funnel" | "bar";
const TAMPILAN: { kode: Tampilan; label: string }[] = [
   { kode: "funnel", label: "Funnel" },
   { kode: "bar", label: "Bar" },
];

function Funnel({ baris }: Readonly<{ baris: BarisProses[] }>) {
   const penuh = Math.max(...baris.map((row) => row.utama), 0);
   return (
      <ol className="flex flex-col gap-2">
         {baris.map((row, i) => {
            const berhenti = i <= 1 ? 0 : Math.max(0, baris[i - 1].utama - row.utama);
            return (
               <li key={row.kode} className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)] items-center gap-3 text-sm">
                  <span className="truncate" title={row.label}>
                     {row.label}
                  </span>
                  <div className="flex items-center gap-3">
                     <div className="bg-muted h-7 flex-1 overflow-hidden rounded-md">
                        <div
                           className="h-full rounded-md"
                           style={{ width: `${penuh > 0 ? (row.utama / penuh) * 100 : 0}%`, backgroundColor: "var(--kategori-1)" }}
                        />
                     </div>
                     <span className="w-14 text-right font-medium tabular-nums">{formatAngka(row.utama)}</span>
                     <span className="text-muted-foreground w-14 text-right tabular-nums">{teksPersen(persenWajar(row.persenUtama))}</span>
                     <span className="text-muted-foreground hidden w-16 text-right tabular-nums sm:inline">
                        {berhenti > 0 ? `−${formatAngka(berhenti)}` : ""}
                     </span>
                  </div>
               </li>
            );
         })}
      </ol>
   );
}

export function KartuProses({ proses, lingkup }: Readonly<{ proses: StatistikData["proses"]; lingkup: StatistikData["lingkup"] }>) {
   const [tampilan, setTampilan] = useState<Tampilan>("bar");
   const { utama, pembanding } = proses;
   const baris = gabungProses(utama.langkah, pembanding?.langkah ?? null);
   const seri = [
      { kunci: "utama", label: `Periode ${utama.label}`, warna: "var(--kategori-1)" },
      ...(pembanding ? [{ kunci: "pembanding", label: `Periode ${pembanding.label}`, warna: "var(--muted-foreground)" }] : []),
   ];

   return (
      <Kartu
         judul="Proses Pendaftaran Mahasiswa Baru"
         subjudul={`Periode Akademik ${lingkup.label}`}
         aksi={
            <div className="flex gap-1" role="group" aria-label="Tampilan grafik proses">
               {TAMPILAN.map((item) => (
                  <Button
                     key={item.kode}
                     size="sm"
                     variant={tampilan === item.kode ? "default" : "outline"}
                     aria-pressed={tampilan === item.kode}
                     onClick={() => setTampilan(item.kode)}
                  >
                     {item.label}
                  </Button>
               ))}
            </div>
         }
      >
         {!(utama.langkah[0]?.jumlah || utama.langkah[1]?.jumlah) ? (
            <p className="text-muted-foreground text-sm">Belum ada data.</p>
         ) : (
            <div className="flex flex-col gap-3">
               {tampilan === "funnel" ? (
                  <Funnel baris={baris} />
               ) : (
                  <BarKelompok
                     data={baris.map((row) => ({
                        label: row.label,
                        utama: row.utama,
                        pembanding: row.pembanding,
                        persen_utama: row.persenUtama,
                        persen_pembanding: row.persenPembanding,
                     }))}
                     seri={seri}
                     lebarMin={480}
                     tooltipExtra={(row, s) => `${teksPersen(persenWajar(row[`persen_${s.kunci}`] as number | null))} dari total akun`}
                  />
               )}
               {!pembanding && (
                  <p className="text-muted-foreground text-xs">Periode {labelPembanding(lingkup.id_periode)} tidak ada data pembanding.</p>
               )}
            </div>
         )}
      </Kartu>
   );
}
