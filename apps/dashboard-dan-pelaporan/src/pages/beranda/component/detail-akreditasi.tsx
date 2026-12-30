import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { Award } from "lucide-react";
import { useState } from "react";
import { formatAngka, formatTanggal, kelompokAkreditasi, susunTingkatAkreditasi, type Dashboard } from "../utils";

type Akreditasi = Dashboard["akreditasi"];
type Props = { data: Akreditasi; levelPt: number };

const SEMUA = "Semua";
const TINGGI_BILAH = ["h-1/4", "h-2/4", "h-3/4", "h-full"];

const PENANDA: Partial<Record<Akreditasi["per_prodi"][number]["kondisi"], { teks: string; warna: string }>> = {
   kedaluwarsa: { teks: "Akreditasi telah berakhir", warna: "bg-red-100 text-red-800 dark:bg-red-400/15 dark:text-red-300" },
   segera_berakhir: { teks: "Akreditasi akan berakhir", warna: "bg-orange-100 text-orange-800 dark:bg-orange-400/15 dark:text-orange-300" },
};

/** Biru untuk Unggul dan Baik Sekali beserta peringkat lama yang setara, oranye untuk Baik. */
const warnaLencana = (kelompok: string, level: number) => {
   if (kelompok === "Kedaluwarsa") return "text-red-600 dark:text-red-400";
   if (level === 0) return "text-muted-foreground";
   return level === 1 ? "text-orange-500" : "text-blue-600 dark:text-blue-400";
};

function Banner({ pt, level }: Readonly<{ pt: Akreditasi["perguruan_tinggi"]; level: number }>) {
   const lewat = level === 0 && Boolean(pt?.peringkat);

   return (
      <div className={cn("flex items-center gap-3 rounded-2xl px-4 py-3 text-white", lewat ? "bg-red-600" : "bg-blue-600")}>
         <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white">
            <Award className={cn("size-6", lewat ? "text-red-600" : "text-blue-600")} aria-hidden="true" />
         </span>
         <div className="min-w-0 flex-1">
            <p className="text-lg leading-tight font-semibold">{pt?.peringkat ?? "Belum diisi"}</p>
            {pt?.tanggal_berakhir && (
               <p className="text-xs">
                  {lewat ? "Kedaluwarsa sejak" : "Berlaku sampai"} {formatTanggal(pt.tanggal_berakhir)}
               </p>
            )}
         </div>
         <span className="flex h-9 shrink-0 items-end gap-1" aria-hidden="true">
            {TINGGI_BILAH.map((tinggi, i) => (
               <span key={tinggi} className={cn("w-2 rounded-xs", tinggi, level > 0 && i <= level ? "bg-amber-400" : "bg-white/30")} />
            ))}
         </span>
      </div>
   );
}

export default function DetailAkreditasi({ data, levelPt }: Readonly<Props>) {
   const [tab, setTab] = useState(SEMUA);
   const tingkat = susunTingkatAkreditasi(data);
   const level = new Map(tingkat.map((item) => [item.nama, item.level]));
   // Filter fakultas atau periode bisa menghilangkan kelompok yang sedang dipilih.
   const aktif = level.has(tab) ? tab : SEMUA;
   const baris = data.per_prodi
      .map((prodi) => ({ ...prodi, kelompok: kelompokAkreditasi(prodi) }))
      .filter(({ kelompok }) => aktif === SEMUA || kelompok === aktif);

   return (
      <Dialog>
         <DialogTrigger asChild>
            <Button variant="link" size="sm" className="text-blue-600 dark:text-blue-400" aria-label="Lihat Detail Akreditasi PT">
               Lihat Detail
            </Button>
         </DialogTrigger>
         {/* Dipusatkan tanpa `translate-y`: posisi setengah piksel membuat isi tabel mengintip di atas header saat digulir. */}
         <DialogContent className="inset-y-0 my-auto h-fit translate-y-0 gap-4 rounded-2xl shadow-2xl sm:max-w-4xl">
            <DialogHeader className="pr-10">
               <DialogTitle className="text-lg font-semibold">Detail Akreditasi Perguruan Tinggi</DialogTitle>
               <DialogDescription className="sr-only">Akreditasi perguruan tinggi dan {data.total} program studi aktif.</DialogDescription>
            </DialogHeader>
            <Banner pt={data.perguruan_tinggi} level={levelPt} />
            <Tabs value={aktif} onValueChange={setTab} className="min-w-0 gap-3">
               <h3 className="text-base font-semibold">Akreditasi Program Studi</h3>
               <div className="overflow-x-auto rounded-xl [scrollbar-width:thin]">
                  <TabsList className="h-10 w-full min-w-max rounded-xl">
                     {[{ nama: SEMUA, jumlah: data.total }, ...tingkat].map(({ nama, jumlah }) => (
                        <TabsTrigger key={nama} value={nama} className="rounded-lg aria-selected:shadow-sm">
                           {nama} ({formatAngka(jumlah)})
                        </TabsTrigger>
                     ))}
                  </TabsList>
               </div>
               {/* `key` mengembalikan gulungan tabel ke atas saat tab berganti. */}
               <TabsContent
                  key={aktif}
                  value={aktif}
                  className="[&_[data-slot=table-container]]:h-[45dvh] [&_[data-slot=table-container]]:overflow-y-auto [&_[data-slot=table-container]]:rounded-lg [&_[data-slot=table-container]]:border [&_[data-slot=table-container]]:[scrollbar-width:thin]"
               >
                  <Table className="border-separate border-spacing-0 [&_:is(th,td)]:border-b [&_:is(th,td):not(:last-child)]:border-r">
                     <TableHeader className="[&_th]:bg-muted sticky top-0 z-10">
                        <TableRow>
                           <TableHead className="w-12">
                              <span className="sr-only">Nomor</span>
                           </TableHead>
                           <TableHead>Program Studi</TableHead>
                           <TableHead>Lembaga Akreditasi</TableHead>
                           <TableHead>Akreditasi</TableHead>
                           <TableHead>Tgl. Berakhir</TableHead>
                        </TableRow>
                     </TableHeader>
                     <TableBody>
                        {baris.map(({ id, nama, lembaga, peringkat, tanggal, kondisi, kelompok }, i) => {
                           const penanda = PENANDA[kondisi];
                           return (
                              <TableRow key={id}>
                                 <TableCell className="text-center tabular-nums">{i + 1}</TableCell>
                                 <TableCell className="min-w-48 whitespace-normal">
                                    {nama}
                                    {penanda && <Badge className={cn("mt-1 flex", penanda.warna)}>{penanda.teks}</Badge>}
                                 </TableCell>
                                 <TableCell>{lembaga ?? "—"}</TableCell>
                                 <TableCell>
                                    <span className="flex items-center gap-2">
                                       <Award
                                          className={cn("size-5 shrink-0", warnaLencana(kelompok, level.get(kelompok) ?? 0))}
                                          aria-hidden="true"
                                       />
                                       <span>
                                          {kelompok}
                                          {kondisi === "kedaluwarsa" && tanggal && peringkat && (
                                             <span className="text-muted-foreground block text-xs">Sebelumnya {peringkat}</span>
                                          )}
                                       </span>
                                    </span>
                                 </TableCell>
                                 <TableCell className="tabular-nums">{tanggal ? formatTanggal(tanggal) : "—"}</TableCell>
                              </TableRow>
                           );
                        })}
                        {baris.length === 0 && (
                           <TableRow>
                              <TableCell colSpan={5} className="text-muted-foreground py-8 text-center">
                                 Tidak ada program studi pada kelompok ini.
                              </TableCell>
                           </TableRow>
                        )}
                     </TableBody>
                  </Table>
               </TabsContent>
            </Tabs>
         </DialogContent>
      </Dialog>
   );
}
