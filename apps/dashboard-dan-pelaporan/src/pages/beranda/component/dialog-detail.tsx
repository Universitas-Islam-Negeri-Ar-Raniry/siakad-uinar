import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type Props = {
   judul: string;
   ringkasan: string;
   catatan: string;
   className?: string;
   children: ReactNode;
};

export default function DialogDetail({ judul, ringkasan, catatan, className, children }: Readonly<Props>) {
   return (
      <Dialog>
         <DialogTrigger asChild>
            <Button variant="link" size="sm" className="text-blue-600 dark:text-blue-400" aria-label={`Lihat Detail ${judul}`}>
               Lihat Detail
            </Button>
         </DialogTrigger>
         <DialogContent className={cn("sm:max-w-2xl", className)}>
            <DialogHeader className="pr-10">
               <DialogTitle>{judul}</DialogTitle>
               <DialogDescription>{ringkasan}</DialogDescription>
            </DialogHeader>
            <div className="max-h-[60dvh] min-w-0 overflow-y-auto">{children}</div>
            <p className="text-muted-foreground text-xs">{catatan}</p>
         </DialogContent>
      </Dialog>
   );
}
