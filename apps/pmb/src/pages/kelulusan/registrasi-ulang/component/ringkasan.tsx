import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn, formatNumber } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { RotateCw } from "lucide-react";
import { type Params, type RingkasanRegistrasi } from "../utils";
import { useRingkasan } from "./use-ringkasan";

const KARTU: { key: keyof RingkasanRegistrasi; label: string; aksen?: boolean }[] = [
   { key: "diterima", label: "Diterima" },
   { key: "belum", label: "Belum daftar ulang" },
   { key: "menunggu", label: "Menunggu pembayaran" },
   { key: "lunas", label: "Lunas", aksen: true },
];

export default function Ringkasan({ params }: Readonly<{ params: Params }>) {
   const { content, isLoading, error, refetch } = useRingkasan(params);

   if (error) {
      return (
         <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm">
            <span>Ringkasan registrasi ulang gagal dimuat.</span>
            <Button size="sm" variant="outline" onClick={() => refetch()}>
               <RotateCw aria-hidden="true" />
               Muat ulang
            </Button>
         </div>
      );
   }

   return (
      <Skeleton loading={isLoading} name="kelulusan_registrasi_ulang_ringkasan">
         <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            {KARTU.map(({ key, label, aksen }) => (
               <Card key={key} className="py-3">
                  <CardContent className="px-4">
                     <div className="text-sm text-muted-foreground">{label}</div>
                     <div className={cn("text-2xl font-semibold tabular-nums", aksen && "text-primary")}>{formatNumber(content?.[key] ?? 0)}</div>
                  </CardContent>
               </Card>
            ))}
         </div>
      </Skeleton>
   );
}
