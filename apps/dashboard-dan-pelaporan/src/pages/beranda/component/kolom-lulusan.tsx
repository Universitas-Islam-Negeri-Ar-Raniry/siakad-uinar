import {
   DropdownMenu,
   DropdownMenuContent,
   DropdownMenuRadioGroup,
   DropdownMenuRadioItem,
   DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { useState, type ReactNode } from "react";
import type { Dashboard } from "../utils";
import Info from "./info";

export type JenjangLulusan = Dashboard["lulusan_tahunan"]["jenjang"][number];

type Props = {
   judul: string;
   info: string;
   data: Dashboard["lulusan_tahunan"];
   children: (jenjang: JenjangLulusan) => ReactNode;
};

/** Satu kolom kartu lulusan. Setiap kolom punya pilihan jenjang sendiri. */
export default function KolomLulusan({ judul, info, data, children }: Readonly<Props>) {
   const [pilihan, setPilihan] = useState<string | null>(null);
   // Pilihan bisa hilang saat filter fakultas/prodi berubah; bawaannya jenjang pertama yang punya lulusan.
   const jenjang =
      data.jenjang.find((item) => item.jenjang === pilihan) ?? data.jenjang.find((item) => item.tahun_ini !== null) ?? data.jenjang[0];

   return (
      <section className="flex min-w-0 flex-col gap-4 border-t py-5 first:border-t-0 first:pt-0 last:pb-0 @2xl:px-5 @2xl:odd:pl-0 @2xl:even:border-l @2xl:even:pr-0 @2xl:nth-2:border-t-0 @2xl:nth-2:pt-0 @2xl:nth-3:pb-0 @4xl:border-t-0 @4xl:py-0! @4xl:nth-2:pr-5 @4xl:nth-3:border-l @4xl:nth-3:pl-5">
         <div className="flex flex-col items-start gap-1">
            <h2 className="text-base">
               {judul} <Info tentang={judul} isi={info} />
            </h2>
            <p className="text-muted-foreground text-sm">Tahun Selesai {data.tahun}</p>
            {jenjang && (
               <DropdownMenu>
                  <DropdownMenuTrigger
                     aria-label={`Jenjang ${judul}: ${jenjang.jenjang} - ${jenjang.nama}`}
                     className="focus-visible:ring-ring/50 flex items-center gap-1 rounded-md py-1 text-left text-sm font-medium text-blue-600 outline-none focus-visible:ring-3 dark:text-blue-400"
                  >
                     Jenjang : {jenjang.jenjang} - {jenjang.nama}
                     <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start">
                     <DropdownMenuRadioGroup value={jenjang.jenjang} onValueChange={setPilihan}>
                        {data.jenjang.map((item) => (
                           <DropdownMenuRadioItem key={item.jenjang} value={item.jenjang}>
                              {item.jenjang} - {item.nama}
                           </DropdownMenuRadioItem>
                        ))}
                     </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
               </DropdownMenu>
            )}
         </div>
         {jenjang && <div className="flex flex-1 flex-col">{children(jenjang)}</div>}
      </section>
   );
}
