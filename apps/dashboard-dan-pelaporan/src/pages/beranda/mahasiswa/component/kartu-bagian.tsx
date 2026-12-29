import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";
import Info from "../../component/info";

type Props = { judul: string; info: string; periode: string; className?: string; children: ReactNode };

export default function KartuBagian({ judul, info, periode, className, children }: Readonly<Props>) {
   return (
      <Card className={cn("ring-foreground/10 h-full rounded-xl shadow-sm", className)}>
         <CardHeader>
            <CardTitle className="flex items-center gap-1.5 font-semibold">
               <h2>{judul}</h2>
               <Info tentang={judul} isi={info} />
            </CardTitle>
            <CardDescription>{periode}</CardDescription>
         </CardHeader>
         <CardContent className="flex min-w-0 flex-1 flex-col gap-4">{children}</CardContent>
      </Card>
   );
}
