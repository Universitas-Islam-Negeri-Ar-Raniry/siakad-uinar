import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { formatTanggalID } from "@/lib/utils";
import { Info } from "lucide-react";
import type { InfoPembatalan as Pembatalan } from "../utils";

/** Rincian pembatalan NIM: kapan, oleh siapa, alasan, dan apakah data SIAKAD ikut dihapus. */
export default function InfoPembatalan({ pembatalan }: Readonly<{ pembatalan: Pembatalan }>) {
   return (
      <Popover>
         <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="size-7" aria-label="Lihat rincian pembatalan" title="Rincian pembatalan">
               <Info aria-hidden="true" />
            </Button>
         </PopoverTrigger>
         <PopoverContent className="w-72 text-sm">
            <dl className="space-y-2">
               <div>
                  <dt className="text-muted-foreground">Dibatalkan</dt>
                  <dd>{formatTanggalID(pembatalan.dibatalkan_pada)}</dd>
               </div>
               <div>
                  <dt className="text-muted-foreground">Oleh</dt>
                  <dd>{pembatalan.dibatalkan_oleh ?? "-"}</dd>
               </div>
               <div>
                  <dt className="text-muted-foreground">Alasan</dt>
                  <dd className="whitespace-pre-wrap break-words">{pembatalan.alasan}</dd>
               </div>
               {pembatalan.riwayat_dihapus ? (
                  <div>
                     <dt className="text-muted-foreground">SIAKAD</dt>
                     <dd>Data SIAKAD dihapus{pembatalan.biodata_dihapus ? " (termasuk biodata)" : ""}</dd>
                  </div>
               ) : null}
            </dl>
         </PopoverContent>
      </Popover>
   );
}
