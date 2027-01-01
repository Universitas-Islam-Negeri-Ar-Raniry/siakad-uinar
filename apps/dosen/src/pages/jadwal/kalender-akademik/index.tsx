import { DataPerPeriode } from "@/components/data-per-periode";
import { Badge } from "@/components/ui/badge";
import { formatRentang, hariIni } from "@/lib/tanggal";
import { cn } from "@/lib/utils";

interface Kegiatan {
   id: string;
   tanggal_mulai: string;
   tanggal_selesai: string;
   keterangan: string | null;
   kegiatan_akademik: { nama: string };
   libur_akademik: { nama: string } | null;
}

function BarisKegiatan({ kegiatan, hari }: { kegiatan: Kegiatan; hari: string }) {
   const { tanggal_mulai, tanggal_selesai, keterangan, kegiatan_akademik, libur_akademik } = kegiatan;
   // Teks YYYY-MM-DD dapat dibandingkan langsung sebagai tanggal.
   const akanDatang = hari < tanggal_mulai;
   const selesai = hari > tanggal_selesai;

   return (
      <li
         className={cn(
            "grid gap-x-4 gap-y-1 px-4 py-3 sm:grid-cols-[14rem_1fr_auto] sm:items-center",
            !akanDatang && !selesai && "bg-primary/5",
         )}
      >
         <div className="text-sm text-muted-foreground">{formatRentang(tanggal_mulai, tanggal_selesai)}</div>
         <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
               <span className="font-medium">{kegiatan_akademik.nama}</span>
               {libur_akademik && <Badge variant="destructive">{libur_akademik.nama}</Badge>}
            </div>
            {keterangan && <div className="text-sm text-muted-foreground">{keterangan}</div>}
         </div>
         <div>
            {akanDatang ? (
               <Badge variant="outline">Akan datang</Badge>
            ) : selesai ? (
               <Badge variant="secondary">Selesai</Badge>
            ) : (
               <Badge>Sedang berlangsung</Badge>
            )}
         </div>
      </li>
   );
}

export default function Index() {
   return (
      <DataPerPeriode<Kegiatan>
         endpoint="/jadwal/kalender-akademik"
         name="jadwal_kalender_akademik"
         title="Kalender Akademik"
         description="Kegiatan akademik dan hari libur pada setiap periode."
         kosong={{
            title: "Kalender akademik belum tersedia",
            description: "Belum ada kegiatan akademik yang diterbitkan.",
         }}
      >
         {(kegiatan) => (
            <ul className="divide-y overflow-hidden rounded-lg border">
               {kegiatan.map((item) => (
                  <BarisKegiatan key={item.id} kegiatan={item} hari={hariIni()} />
               ))}
            </ul>
         )}
      </DataPerPeriode>
   );
}
