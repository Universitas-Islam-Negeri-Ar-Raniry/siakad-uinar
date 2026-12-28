import { RoleAksesBadge } from "@/components/role-akses-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatNumber } from "@/lib/utils";
import type { Ringkasan } from "../utils";

export default function PenggunaPerPeran({ data }: { data: Ringkasan["pengguna"]["per_peran"] }) {
   return (
      <Card className="h-full">
         <CardHeader>
            <CardTitle>Pengguna per peran</CardTitle>
            <CardDescription>Jumlah akun terdaftar</CardDescription>
         </CardHeader>
         <CardContent>
            {data.length === 0 ? (
               <p className="text-muted-foreground">Belum ada pengguna.</p>
            ) : (
               <ul className="divide-y">
                  {data.map(({ peran, jumlah }) => (
                     <li key={peran} className="flex items-center justify-between gap-4 py-2 first:pt-0 last:pb-0">
                        <RoleAksesBadge role={peran} />
                        <span className="tabular-nums">{formatNumber(jumlah)}</span>
                     </li>
                  ))}
               </ul>
            )}
         </CardContent>
      </Card>
   );
}
