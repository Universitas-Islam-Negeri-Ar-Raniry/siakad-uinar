import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { gooeyToast } from "@/components/ui/goey-toaster";
import { Textarea } from "@/components/ui/textarea";
import { Copy } from "lucide-react";

const salin = async (kunci: string) => {
   try {
      await navigator.clipboard.writeText(kunci);
      gooeyToast.success("Key disalin");
   } catch {
      gooeyToast.error("Key gagal disalin. Salin manual dari kotak teks.");
   }
};

export function IsiKunci({ kunci, onTutup }: { kunci: string; onTutup: () => void }) {
   return (
      <>
         <Textarea
            readOnly
            value={kunci}
            aria-label="API key"
            className="min-h-0 resize-none font-mono break-all"
            onFocus={(event) => event.currentTarget.select()}
         />
         <DialogFooter>
            <Button variant="outline" onClick={onTutup}>
               Tutup
            </Button>
            <Button onClick={() => void salin(kunci)}>
               <Copy /> Salin
            </Button>
         </DialogFooter>
      </>
   );
}
