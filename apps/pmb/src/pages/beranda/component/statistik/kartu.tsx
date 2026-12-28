import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ReactNode } from "react";

type Props = { judul: string; subjudul: string; aksi?: ReactNode; children: ReactNode };

/** Kartu statistik: judul, subjudul abu-abu kecil (label periode), dan aksi opsional di kanan atas. */
export function Kartu({ judul, subjudul, aksi, children }: Readonly<Props>) {
   return (
      <Card className="h-full">
         <CardHeader>
            <CardTitle>{judul}</CardTitle>
            <CardDescription className="text-xs">{subjudul}</CardDescription>
            {aksi && <CardAction>{aksi}</CardAction>}
         </CardHeader>
         <CardContent>{children}</CardContent>
      </Card>
   );
}
