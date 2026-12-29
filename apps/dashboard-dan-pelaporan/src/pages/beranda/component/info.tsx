import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Info as IkonInfo } from "lucide-react";

type Props = { tentang: string; isi: string };

export default function Info({ tentang, isi }: Readonly<Props>) {
   return (
      <Tooltip>
         <TooltipTrigger
            type="button"
            aria-label={`Penjelasan ${tentang}`}
            className="text-muted-foreground focus-visible:ring-ring/50 relative inline-flex shrink-0 rounded-full align-middle outline-none after:absolute after:-inset-1.5 focus-visible:ring-3"
         >
            <IkonInfo className="size-3.5" aria-hidden="true" />
         </TooltipTrigger>
         <TooltipContent>{isi}</TooltipContent>
      </Tooltip>
   );
}
