import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn, formatNumber } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { RotateCw } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { ITEM_KELENGKAPAN, KARTU_STATUS, LABEL_ITEM, type ItemKelengkapan, type Params } from "../utils";
import { useRingkasan } from "./use-ringkasan";

type Props = Readonly<{ params: Params; setParams: Dispatch<SetStateAction<Params>> }>;

/**
 * Kartu per status dan chip per item yang kurang. Klik kartu atau chip menyaring tabel; klik lagi yang aktif untuk melepas.
 * Chip item menyaring pendaftar belum lengkap, karena hitungannya hanya untuk pendaftar belum finalisasi.
 */
export default function Ringkasan({ params, setParams }: Props) {
   const { content, isLoading, error, refetch } = useRingkasan(params);

   if (error) {
      return (
         <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm">
            <span>Ringkasan kelengkapan syarat gagal dimuat.</span>
            <Button size="sm" variant="outline" onClick={() => refetch()}>
               <RotateCw aria-hidden="true" />
               Muat ulang
            </Button>
         </div>
      );
   }

   const pilihItem = (item: ItemKelengkapan, aktif: boolean) =>
      setParams((prev) => (aktif ? { ...prev, kurang: "" } : { ...prev, kurang: item, status: "BELUM_LENGKAP" }));

   return (
      <Skeleton loading={isLoading} name="seleksi_kelengkapan_syarat_ringkasan">
         <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
               {KARTU_STATUS.map(({ key, status, label }) => {
                  const aktif = params.status === status;
                  return (
                     <button
                        key={key}
                        type="button"
                        aria-pressed={aktif}
                        onClick={() => setParams((prev) => ({ ...prev, status: aktif ? "" : status, ...(aktif || status !== "BELUM_LENGKAP" ? { kurang: "" } : {}) }))}
                        className="rounded-xl text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                     >
                        <Card className={cn("h-full py-3 transition-colors hover:bg-muted/50", aktif && "border-primary bg-primary/5")}>
                           <CardContent className="px-4">
                              <div className="text-sm text-muted-foreground">{label}</div>
                              <div className={cn("text-2xl font-semibold tabular-nums", aktif && "text-primary")}>{formatNumber(content?.[key] ?? 0)}</div>
                              {key === "belum_lengkap" && (content?.belum_dihubungi ?? 0) > 0 && (
                                 <div className="text-xs text-muted-foreground tabular-nums">{formatNumber(content?.belum_dihubungi ?? 0)} belum dihubungi</div>
                              )}
                           </CardContent>
                        </Card>
                     </button>
                  );
               })}
            </div>
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Saring menurut item yang kurang">
               <span className="text-sm text-muted-foreground">Kurang:</span>
               {ITEM_KELENGKAPAN.map((item) => {
                  const aktif = params.kurang === item;
                  const jumlah = content?.kurang?.[item] ?? 0;
                  return (
                     <Button
                        key={item}
                        type="button"
                        size="sm"
                        variant={aktif ? "default" : "outline"}
                        aria-pressed={aktif}
                        disabled={jumlah === 0 && !aktif}
                        onClick={() => pilihItem(item, aktif)}
                        className="rounded-full"
                     >
                        {LABEL_ITEM[item]}
                        <span className="tabular-nums">{formatNumber(jumlah)}</span>
                     </Button>
                  );
               })}
            </div>
         </div>
      </Skeleton>
   );
}
