import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn, formatNumber } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { RotateCw } from "lucide-react";
import { type Params, type Ringkasan as DataRingkasan } from "../utils";
import { useRingkasan } from "./use-ringkasan";

const KARTU: { key: keyof DataRingkasan; label: string; aksen?: boolean }[] = [
   { key: "diterima", label: "Diterima" },
   { key: "belum_daftar_ulang", label: "Belum daftar ulang" },
   { key: "menunggu_pembayaran", label: "Menunggu pembayaran" },
   { key: "siap", label: "Siap di-generate", aksen: true },
   { key: "sudah", label: "Sudah menjadi mahasiswa" },
];

export default function Ringkasan({ params }: Readonly<{ params: Params }>) {
   const { content, isLoading, error, refetch } = useRingkasan(params);

   if (error) {
      return (
         <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm">
            <span>Ringkasan pendaftar gagal dimuat.</span>
            <Button size="sm" variant="outline" onClick={() => refetch()}>
               <RotateCw aria-hidden="true" />
               Muat ulang
            </Button>
         </div>
      );
   }

   return (
      <Skeleton loading={isLoading} name="kelulusan_generate_mahasiswa_ringkasan">
         <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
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
