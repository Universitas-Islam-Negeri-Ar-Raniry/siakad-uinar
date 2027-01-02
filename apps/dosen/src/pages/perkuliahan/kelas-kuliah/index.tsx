import { BarisTautan, DaftarTautan } from "@/components/daftar-tautan";
import { DataPerPeriode } from "@/components/data-per-periode";
import { Badge } from "@/components/ui/badge";
import { formatPengajar, type Matakuliah, type Pengajar } from "@/lib/jadwal";
import { User } from "lucide-react";

interface Kelas {
   id: string;
   nama: string;
   kapasitas: number;
   peserta: number;
   semester: number;
   matakuliah: Matakuliah;
   program_studi: string;
   dosen: Pengajar[];
}

export default function Index() {
   return (
      <DataPerPeriode<Kelas>
         endpoint="/perkuliahan/kelas-kuliah"
         name="perkuliahan_kelas_kuliah"
         title="Kelas Kuliah"
         description="Kelas yang Anda ajar pada periode terpilih. Pilih kelas untuk melihat peserta dan pertemuannya."
         kosong={{
            title: "Belum ada kelas kuliah",
            description: "Kelas akan muncul setelah Anda ditetapkan sebagai pengajar.",
         }}
      >
         {(kelas) => (
            <DaftarTautan>
               {kelas.map((item) => (
                  <BarisTautan key={item.id} to={`/perkuliahan/kelas-kuliah/detail/${item.id}`}>
                     <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                           <div className="font-medium">{item.matakuliah.nama}</div>
                           <div className="text-sm text-muted-foreground">
                              {item.matakuliah.kode} · Kelas {item.nama} · {item.matakuliah.sks} SKS
                           </div>
                           <div className="text-sm text-muted-foreground">
                              {item.program_studi} · Semester {item.semester}
                           </div>
                        </div>
                        <Badge variant="outline">
                           {item.peserta}/{item.kapasitas} peserta
                        </Badge>
                     </div>
                     <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                        <User className="size-4 shrink-0" aria-hidden="true" />
                        {formatPengajar(item.dosen)}
                     </div>
                  </BarisTautan>
               ))}
            </DaftarTautan>
         )}
      </DataPerPeriode>
   );
}
