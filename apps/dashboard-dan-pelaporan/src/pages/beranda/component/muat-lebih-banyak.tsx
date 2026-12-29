import { Button } from "@/components/ui/button";
import { formatAngka } from "../utils";

export const BARIS_PER_MUAT = 10;

type Props = { tampil: number; total: number; onMuat: () => void };

export default function MuatLebihBanyak({ tampil, total, onMuat }: Readonly<Props>) {
   return (
      <div className="flex flex-col items-center gap-2">
         <p className="text-muted-foreground text-xs" aria-live="polite">
            Menampilkan {formatAngka(Math.min(tampil, total))} dari {formatAngka(total)} program studi
         </p>
         {tampil < total && (
            <Button
               variant="outline"
               className="border-blue-600 text-blue-600 hover:bg-blue-50 hover:text-blue-700 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-blue-400/10 dark:hover:text-blue-300"
               onClick={onMuat}
            >
               Muat Lebih Banyak
            </Button>
         )}
      </div>
   );
}
