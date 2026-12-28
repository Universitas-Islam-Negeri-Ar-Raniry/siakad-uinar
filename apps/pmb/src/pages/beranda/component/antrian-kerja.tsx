import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowRight, Camera, CircleCheck, FileText, RotateCcw, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import type { StatistikData } from "../types";
import { formatAngka, tautanPendaftar, urutAntrian, type Antrian, type FilterBeranda } from "../utils";

type Props = Pick<StatistikData, "antrian"> & { tahap: Parameters<typeof urutAntrian>[1]; filter: FilterBeranda };

const TAMPIL: Record<keyof Antrian, { ikon: LucideIcon; aksen: string; ikonBg: string; tombol: string }> = {
   perlu_verifikasi: { ikon: FileText, aksen: "border-l-amber-500", ikonBg: "bg-amber-100 text-amber-700", tombol: "Verifikasi sekarang" },
   menunggu_perbaikan: { ikon: RotateCcw, aksen: "border-l-blue-500", ikonBg: "bg-blue-100 text-blue-700", tombol: "Lihat daftar" },
   foto_menunggu: { ikon: Camera, aksen: "border-l-amber-500", ikonBg: "bg-amber-100 text-amber-700", tombol: "" },
   daftar_ulang_belum_lunas: { ikon: CircleCheck, aksen: "border-l-emerald-500", ikonBg: "bg-emerald-100 text-emerald-700", tombol: "" },
};

export function AntrianKerja({ antrian, tahap, filter }: Readonly<Props>) {
   const items = urutAntrian(antrian, tahap);

   return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
         {items.map((item) => {
            const selesai = item.jumlah === 0;
            const tampil = TAMPIL[item.kode];
            const Ikon = selesai ? CircleCheck : tampil.ikon;
            return (
               <Card key={item.kode} className={cn("border-l-4 py-4", tampil.aksen, selesai && "opacity-60")}>
                  <CardContent className="flex flex-col gap-2 px-4">
                     <div className="flex items-center justify-between gap-3">
                        <span className={cn("flex size-9 items-center justify-center rounded-lg", tampil.ikonBg)} aria-hidden="true">
                           <Ikon className="size-5" />
                        </span>
                        <span className="text-3xl font-semibold tabular-nums">{formatAngka(item.jumlah)}</span>
                     </div>
                     <p className="font-medium">{item.label}</p>
                     {item.status && !selesai ? (
                        <Button asChild variant="outline" size="sm" className="w-fit">
                           <Link to={tautanPendaftar(filter, item.status)}>
                              {tampil.tombol} <ArrowRight aria-hidden="true" />
                           </Link>
                        </Button>
                     ) : (
                        <p className="text-muted-foreground text-xs">
                           {selesai
                              ? "Semua beres"
                              : item.kode === "foto_menunggu"
                                ? `Sudah termasuk dalam ${formatAngka(antrian.perlu_verifikasi)}`
                                : item.keterangan}
                        </p>
                     )}
                  </CardContent>
               </Card>
            );
         })}
      </div>
   );
}
