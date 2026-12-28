import { Card, CardContent } from "@/components/ui/card";
import { formatNumber } from "@/lib/utils";
import { Link } from "react-router-dom";
import type { Ringkasan } from "../utils";

type Angka = { label: string; nilai: number; keterangan: string; url?: string };

export default function AngkaRingkas({ data }: { data: Ringkasan }) {
   const { pengguna, aplikasi, permintaan_24_jam: permintaan } = data;

   const daftar: Angka[] = [
      { label: "Pengguna", nilai: pengguna.total, keterangan: "Akun terdaftar", url: "/pengguna" },
      {
         label: "Aplikasi aktif",
         nilai: aplikasi.aktif,
         keterangan: `Dari ${formatNumber(aplikasi.total)} aplikasi internal`,
         url: "/aplikasi-internal",
      },
      { label: "Permintaan API", nilai: permintaan.total, keterangan: "24 jam terakhir" },
      {
         label: "Permintaan gagal",
         nilai: permintaan.ditolak + permintaan.galat,
         keterangan: `${formatNumber(permintaan.ditolak)} ditolak, ${formatNumber(permintaan.galat)} galat server`,
      },
   ];

   return (
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
         {daftar.map(({ label, nilai, keterangan, url }) => {
            const kartu = (
               <Card size="sm" className={url ? "h-full transition-colors group-hover:bg-muted/50" : "h-full"}>
                  <CardContent className="space-y-1">
                     <p className="text-muted-foreground">{label}</p>
                     <p className="text-2xl font-semibold">{formatNumber(nilai)}</p>
                     <p className="text-xs text-muted-foreground">{keterangan}</p>
                  </CardContent>
               </Card>
            );

            return url ? (
               <Link key={label} to={url} className="group rounded-4xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                  {kartu}
               </Link>
            ) : (
               <div key={label}>{kartu}</div>
            );
         })}
      </div>
   );
}
