import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn, formatNumber } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { RotateCw } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { STATUS_KARTU, type Params } from "../utils";
import { useRingkasan } from "./use-ringkasan";

type Props = Readonly<{ params: Params; setParams: Dispatch<SetStateAction<Params>> }>;

/** Kartu per status; klik kartu menyaring tabel, klik lagi kartu aktif untuk menampilkan semua. */
export default function Ringkasan({ params, setParams }: Props) {
   const { content, isLoading, error, refetch } = useRingkasan(params);

   if (error) {
      return (
         <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-sm">
            <span>Ringkasan pengisian nilai gagal dimuat.</span>
            <Button size="sm" variant="outline" onClick={() => refetch()}>
               <RotateCw aria-hidden="true" />
               Muat ulang
            </Button>
         </div>
      );
   }

   return (
      <Skeleton loading={isLoading} name="seleksi_pengisian_nilai_ringkasan">
         <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            {STATUS_KARTU.map(({ key, status, label }) => {
               const aktif = params.status === status;
               return (
                  <button
                     key={key}
                     type="button"
                     aria-pressed={aktif}
                     onClick={() => setParams((prev) => ({ ...prev, status: aktif ? "" : status }))}
                     className="rounded-xl text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  >
                     <Card className={cn("h-full py-3 transition-colors hover:bg-muted/50", aktif && "border-primary bg-primary/5")}>
                        <CardContent className="px-4">
                           <div className="text-sm text-muted-foreground">{label}</div>
                           <div className={cn("text-2xl font-semibold tabular-nums", aktif && "text-primary")}>{formatNumber(content?.[key] ?? 0)}</div>
                        </CardContent>
                     </Card>
                  </button>
               );
            })}
         </div>
      </Skeleton>
   );
}
