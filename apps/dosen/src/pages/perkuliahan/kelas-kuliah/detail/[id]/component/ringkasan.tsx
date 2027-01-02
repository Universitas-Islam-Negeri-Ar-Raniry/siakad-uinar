import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { DetailItem, DetailList } from "@/lib/detail";
import type { Kelas } from "../types";

/** Ringkasan kelas di bagian atas tab. */
export function Ringkasan({ kelas }: { kelas: Kelas }) {
   const { matakuliah } = kelas;

   return (
      <div className="row gap-y-1">
         <DetailList col="6">
            <DetailItem label="Program Studi" value={kelas.program_studi} />
            <DetailItem label="Mata Kuliah" value={`${matakuliah.kode} - ${matakuliah.nama} - ${matakuliah.sks} SKS`} />
            <DetailItem label="Kurikulum" value={kelas.tahun_kurikulum} />
            <DetailItem label="Kapasitas" value={kelas.kapasitas} />
         </DetailList>
         <DetailList col="6">
            <DetailItem label="Periode" value={kelas.periode} />
            <DetailItem label="Nama Kelas" value={kelas.nama} />
            <DetailItem label="Sistem Kuliah" value={kelas.sistem_kuliah} />
            <DetailItem
               label="Peserta"
               value={
                  <span className="flex items-center gap-1.5">
                     {kelas.peserta.length}/{kelas.kapasitas}
                     <Tooltip>
                        <TooltipTrigger aria-label="Keterangan peserta">
                           <Info className="size-4 text-muted-foreground" aria-hidden="true" />
                        </TooltipTrigger>
                        <TooltipContent>Jumlah peserta dibandingkan kapasitas kelas</TooltipContent>
                     </Tooltip>
                  </span>
               }
            />
         </DetailList>
      </div>
   );
}
