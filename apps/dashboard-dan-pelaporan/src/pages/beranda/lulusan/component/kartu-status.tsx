import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { GraduationCap } from "lucide-react";
import KartuBagian from "../../component/kartu-bagian";
import { formatAngka, formatDesimal } from "../../utils";
import { STATUS_LULUSAN, persenDari, type DetailTracer } from "../utils";
import { AngkaUtama, CatatanKaki, PerubahanPeriode } from "./bagian";

export default function KartuStatus({ tracer, tahun }: Readonly<{ tracer: DetailTracer; tahun: string }>) {
   const { responden, status, lalu } = tracer;

   return (
      <KartuBagian
         judul="Status Lulusan"
         info="Kegiatan lulusan saat mengisi tracer study: bekerja, belum bekerja, wiraswasta, lanjut studi, atau mencari kerja."
         periode={`Tahun Selesai ${tahun}`}
      >
         <AngkaUtama ikon={GraduationCap} angka={formatAngka(responden)}>
            <PerubahanPeriode nilai={responden} lalu={lalu?.responden ?? null} format={formatAngka} />
         </AngkaUtama>
         <ol className="flex flex-col gap-3">
            {STATUS_LULUSAN.map((nama, i) => {
               const persen = persenDari(status[nama], responden);
               return (
                  <Tooltip key={nama}>
                     <TooltipTrigger asChild>
                        <li className="flex flex-col gap-1.5">
                           <span className="flex justify-between gap-3">
                              <span>
                                 {i + 1}. {nama}
                              </span>
                              <span className="shrink-0 font-medium tabular-nums">{formatAngka(status[nama])} Mhs</span>
                           </span>
                           <span className="bg-muted h-2 overflow-hidden rounded-full" aria-hidden="true">
                              <span className="bg-kategori-1 block h-full rounded-full" style={{ width: `${persen}%` }} />
                           </span>
                        </li>
                     </TooltipTrigger>
                     <TooltipContent className="pointer-events-none">
                        {nama}: {formatAngka(status[nama])} dari {formatAngka(responden)} pengisi ({formatDesimal(persen)}%)
                     </TooltipContent>
                  </Tooltip>
               );
            })}
         </ol>
         <CatatanKaki isi={["Status dihitung dari lulusan yang mengisi tracer study, bukan dari seluruh lulusan."]} />
      </KartuBagian>
   );
}
