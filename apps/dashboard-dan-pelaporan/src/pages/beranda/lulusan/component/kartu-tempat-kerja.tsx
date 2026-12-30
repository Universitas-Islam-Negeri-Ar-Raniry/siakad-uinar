import { Building, Building2, Globe, Store, type LucideIcon } from "lucide-react";
import KartuBagian from "../../component/kartu-bagian";
import { formatAngka } from "../../utils";
import { TEMPAT_KERJA, type DetailTracer, type TempatKerja } from "../utils";
import { CatatanKaki, KotakIkon } from "./bagian";

const TAMPILAN: Record<TempatKerja, { ikon: LucideIcon; keterangan: string }> = {
   "Instansi Lokal": { ikon: Building, keterangan: "Instansi atau perusahaan tingkat lokal/wilayah" },
   "Instansi Nasional": { ikon: Building2, keterangan: "Instansi atau perusahaan tingkat nasional" },
   "Instansi Multinasional": { ikon: Globe, keterangan: "Instansi atau perusahaan tingkat internasional" },
   "Perusahaan Sendiri": { ikon: Store, keterangan: "Lulusan yang menjalankan usahanya sendiri" },
};

export default function KartuTempatKerja({ tracer, tahun }: Readonly<{ tracer: DetailTracer; tahun: string }>) {
   return (
      <KartuBagian
         judul="Tingkat Tempat Kerja"
         info="Jumlah lulusan menurut tingkat atau ukuran tempat kerjanya pada isian tracer study."
         periode={`Tahun Selesai ${tahun}`}
      >
         <ul className="divide-y">
            {TEMPAT_KERJA.map((nama) => (
               <li key={nama} className="flex items-center gap-3 py-4 first:pt-0">
                  <KotakIkon ikon={TAMPILAN[nama].ikon} />
                  <span className="min-w-0 flex-1">
                     <span className="block font-semibold">{nama}</span>
                     <span className="text-muted-foreground text-xs">{TAMPILAN[nama].keterangan}</span>
                  </span>
                  <span className="shrink-0 font-medium tabular-nums">{formatAngka(tracer.tempat_kerja[nama])} Mhs</span>
               </li>
            ))}
         </ul>
         <CatatanKaki isi={["Hanya lulusan yang bekerja atau berwiraswasta yang dihitung."]} />
      </KartuBagian>
   );
}
