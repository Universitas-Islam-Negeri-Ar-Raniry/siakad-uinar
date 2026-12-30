import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import Arah from "../../component/arah";
import Info from "../../component/info";
import { formatDesimal, persenPerubahan } from "../../utils";
import { formatRupiah } from "../utils";

type Props = { judul: string; info: string; nilai: number; lalu: number; turunBaik?: boolean };

export default function MetrikUang({ judul, info, nilai, lalu, turunBaik }: Readonly<Props>) {
   const persen = persenPerubahan(nilai, lalu) ?? 0;

   return (
      <div className="flex min-w-0 flex-col gap-1">
         <p className="text-muted-foreground flex items-center gap-1.5">
            {judul}
            <Info tentang={judul} isi={info} />
         </p>
         <p className="text-lg font-semibold tabular-nums">{formatRupiah(nilai)}</p>
         <Tooltip>
            <TooltipTrigger asChild>
               <p className="text-muted-foreground w-fit text-xs">
                  <Arah selisih={persen} turunBaik={turunBaik}>
                     {formatDesimal(Math.abs(persen))}%
                  </Arah>{" "}
                  dari periode lalu
               </p>
            </TooltipTrigger>
            <TooltipContent>Periode lalu: {formatRupiah(lalu)}</TooltipContent>
         </Tooltip>
      </div>
   );
}
