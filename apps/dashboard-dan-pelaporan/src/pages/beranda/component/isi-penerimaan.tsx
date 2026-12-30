import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ChevronRight } from "lucide-react";
import { formatAngka, formatDesimal, ringkasPeriode, totalCalon, type Dashboard } from "../utils";
import Funnel from "./funnel";
import Info from "./info";
import Perubahan from "./perubahan";
import TautanDetail from "./tautan-detail";

const TAHAP = [
   { kunci: "peminat", label: "Peminat", info: "Total calon mahasiswa yang mendaftar, tapi belum membayar tagihan formulir." },
   { kunci: "pendaftar", label: "Pendaftar", info: "Total calon mahasiswa yang sudah membayar tagihan formulir dan akunnya aktif." },
   { kunci: "diterima", label: "Diterima Prodi", info: "Pendaftar yang dinyatakan diterima di salah satu prodi pilihannya." },
   { kunci: "daftar_ulang", label: "Daftar Ulang", info: "Pendaftar diterima yang sudah melunasi daftar ulang." },
] as const;

const JUMLAH_PRODI = 3;

type Props = {
   data: Dashboard["penerimaan"];
   periode: string;
   onPilihPeriode: (idPeriode: number) => void;
};

export default function IsiPenerimaan({ data, periode, onPilihPeriode }: Readonly<Props>) {
   const { pembanding, periode_terakhir: terakhir } = data;
   const namaLalu = pembanding && ringkasPeriode(pembanding.nama);
   const adaPembanding = pembanding !== null && totalCalon(pembanding) > 0;
   const tahap = TAHAP.map((item) => ({ ...item, jumlah: data[item.kunci], lalu: pembanding?.[item.kunci] ?? 0 }));
   const total = totalCalon(data);
   const persentase = (jumlah: number) => `${formatDesimal((jumlah / total) * 100)}%`;

   const rincian = ({ label, jumlah, lalu }: (typeof tahap)[number]) => (
      <TooltipContent className="flex-col items-start gap-0.5 tabular-nums">
         <span className="font-medium">
            {label}: {formatAngka(jumlah)}
         </span>
         <span>
            {persentase(jumlah)} dari {formatAngka(total)} calon mahasiswa
         </span>
         {adaPembanding && (
            <span>
               {namaLalu}: {formatAngka(lalu)}
            </span>
         )}
      </TooltipContent>
   );

   return (
      <div className="@container flex flex-1 flex-col gap-5">
         {total === 0 ? (
            <div className="flex flex-col items-start gap-3 text-sm">
               <p className="text-muted-foreground">
                  Belum ada calon mahasiswa pada periode {periode}.{terakhir && ` Data terakhir ada pada ${terakhir.nama}.`}
               </p>
               {terakhir && (
                  <Button variant="outline" size="sm" onClick={() => onPilihPeriode(terakhir.id_periode)}>
                     Buka {terakhir.nama}
                  </Button>
               )}
            </div>
         ) : (
            <>
               <div>
                  <div className="relative">
                     <dl className="grid grid-cols-4">
                        {tahap.map((item) => (
                           <div key={item.kunci} className="flex min-w-0 flex-col gap-1 px-1.5 pb-4 first:pl-0 @md:px-2">
                              <dt className="text-muted-foreground text-xs @md:text-sm">
                                 {item.label} <Info tentang={item.label} isi={item.info} />
                              </dt>
                              <Tooltip>
                                 <TooltipTrigger asChild>
                                    <dd className="mt-auto w-fit text-lg font-semibold tabular-nums @md:text-2xl">
                                       {formatAngka(item.jumlah)}
                                    </dd>
                                 </TooltipTrigger>
                                 {rincian(item)}
                              </Tooltip>
                              <dd className="text-xs">
                                 <span className="block tabular-nums">
                                    <span className="font-medium">{persentase(item.jumlah)}</span>{" "}
                                    <span className="text-muted-foreground">dari total</span>
                                 </span>
                                 {adaPembanding && <Perubahan nilai={item.jumlah} lalu={item.lalu} />}
                                 <span className="text-muted-foreground block">
                                    {adaPembanding ? `dari ${namaLalu}` : namaLalu ? `Tanpa data ${namaLalu}` : "Tanpa pembanding"}
                                 </span>
                              </dd>
                           </div>
                        ))}
                     </dl>
                     <div className="h-40 @md:h-72">
                        <Funnel nilai={tahap.map(({ jumlah }) => jumlah)} />
                     </div>
                     <div className="pointer-events-none absolute inset-0 grid grid-cols-4" aria-hidden="true">
                        {tahap.map((item) => (
                           <div key={item.kunci} className="border-foreground/20 flex items-end border-l border-dashed first:border-l-0">
                              <Tooltip>
                                 <TooltipTrigger asChild>
                                    <div className="hover:bg-foreground/5 pointer-events-auto h-40 w-full @md:h-72 transition-colors" />
                                 </TooltipTrigger>
                                 {rincian(item)}
                              </Tooltip>
                           </div>
                        ))}
                     </div>
                  </div>
                  <div className="grid grid-cols-4 items-center border-t pt-3 text-xs @md:text-sm">
                     <span className="text-muted-foreground">
                        Tingkat Konversi{" "}
                        <Info
                           tentang="Tingkat Konversi"
                           isi="Persentase pendaftar, diterima prodi, dan daftar ulang terhadap total calon mahasiswa (peminat + pendaftar)."
                        />
                     </span>
                     {tahap.slice(1).map((item, i) => (
                        <span key={item.kunci} className="relative text-center font-medium tabular-nums">
                           {i > 0 && (
                              <ChevronRight
                                 className="text-muted-foreground absolute top-1/2 left-0 size-3.5 -translate-x-1/2 -translate-y-1/2"
                                 aria-hidden="true"
                              />
                           )}
                           <span className="sr-only">{item.label} </span>
                           {persentase(item.jumlah)}
                        </span>
                     ))}
                  </div>
               </div>

               <section className="flex flex-col gap-1">
                  <h3 className="text-base font-semibold">
                     3 Prodi Peminat Tertinggi{" "}
                     <Info
                        tentang="3 Prodi Peminat Tertinggi"
                        isi="Dihitung dari pilihan pertama semua calon mahasiswa, sudah atau belum membayar formulir."
                     />
                  </h3>
                  {data.per_prodi.length > 0 ? (
                     <ol className="divide-y text-sm">
                        {data.per_prodi.slice(0, JUMLAH_PRODI).map((prodi, i) => (
                           <li key={prodi.id} className="flex items-center gap-3 py-2.5">
                              <span className="shrink-0 rounded-md bg-blue-600 px-1.5 py-0.5 text-xs font-medium text-white tabular-nums">
                                 {String(i + 1).padStart(2, "0")}
                              </span>
                              <span className="min-w-0 flex-1">{prodi.nama}</span>
                              <span className="font-medium tabular-nums">{formatAngka(prodi.jumlah)}</span>
                           </li>
                        ))}
                     </ol>
                  ) : (
                     <p className="text-muted-foreground text-sm">Belum ada calon mahasiswa yang memilih prodi.</p>
                  )}
               </section>

               <div className="mt-auto flex justify-end border-t pt-3">
                  <TautanDetail ke="/beranda/penerimaan" judul="Penerimaan Mahasiswa Baru" />
               </div>
            </>
         )}
      </div>
   );
}
