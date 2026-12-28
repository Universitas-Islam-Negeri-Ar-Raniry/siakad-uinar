import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatTanggalID } from "@/lib/utils";
import { ReceiptText } from "lucide-react";
import type { DaftarUlang } from "../utils";

/** Rincian pelunasan: kapan, oleh siapa, dan catatan pembayarannya. */
export default function PembayaranPopover({ daftarUlang }: Readonly<{ daftarUlang: DaftarUlang }>) {
   return (
      <Popover>
         <Tooltip>
            <TooltipTrigger asChild>
               <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="size-7" aria-label="Lihat rincian pembayaran">
                     <ReceiptText aria-hidden="true" />
                  </Button>
               </PopoverTrigger>
            </TooltipTrigger>
            <TooltipContent>Rincian pembayaran</TooltipContent>
         </Tooltip>
         <PopoverContent className="w-72 text-sm">
            <dl className="space-y-2">
               <div>
                  <dt className="text-muted-foreground">Ditandai lunas</dt>
                  <dd>{daftarUlang.lunas_pada ? formatTanggalID(daftarUlang.lunas_pada) : "-"}</dd>
               </div>
               <div>
                  <dt className="text-muted-foreground">Oleh</dt>
                  <dd>{daftarUlang.lunas_oleh ?? "-"}</dd>
               </div>
               <div>
                  <dt className="text-muted-foreground">Catatan pembayaran</dt>
                  <dd className="whitespace-pre-wrap break-words">{daftarUlang.catatan_pembayaran ?? "-"}</dd>
               </div>
            </dl>
         </PopoverContent>
      </Popover>
   );
}
