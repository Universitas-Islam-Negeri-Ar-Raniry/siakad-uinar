import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber } from "@/lib/utils";
import { Link } from "react-router-dom";
import type { Ringkasan } from "../utils";

export default function AplikasiTeratas({ data }: { data: Ringkasan["aplikasi_teratas"] }) {
   return (
      <Card className="h-full">
         <CardHeader>
            <CardTitle>Aplikasi paling sering mengakses</CardTitle>
            <CardDescription>Jumlah permintaan, 7 hari terakhir</CardDescription>
         </CardHeader>
         <CardContent>
            {data.length === 0 ? (
               <p className="text-muted-foreground">Belum ada aplikasi yang mengakses API.</p>
            ) : (
               <ol className="divide-y">
                  {data.map(({ id, nama, jumlah }) => (
                     <li key={id} className="flex items-center justify-between gap-4 py-2 first:pt-0 last:pb-0">
                        <Link to={`/aplikasi-internal/detail/${id}`} className="min-w-0 truncate underline-offset-4 hover:underline">
                           {nama}
                        </Link>
                        <span className="tabular-nums">{formatNumber(jumlah)}</span>
                     </li>
                  ))}
               </ol>
            )}
         </CardContent>
      </Card>
   );
}
