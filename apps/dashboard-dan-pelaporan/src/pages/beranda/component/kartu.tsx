import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

type Props = { judul: string; keterangan?: string; aksi?: ReactNode; className?: string; children: ReactNode };

export default function Kartu({ judul, keterangan, aksi, className, children }: Readonly<Props>) {
   return (
      <Card className={cn("min-w-0", className)}>
         <CardHeader>
            <CardTitle>
               <h2>{judul}</h2>
            </CardTitle>
            {keterangan && <CardDescription>{keterangan}</CardDescription>}
            {aksi && <CardAction>{aksi}</CardAction>}
         </CardHeader>
         <CardContent className="flex flex-1 flex-col gap-5">{children}</CardContent>
      </Card>
   );
}
