import { Card } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, Info, TriangleAlert } from "lucide-react";
import { formatTanggal, type Peringatan } from "../utils";

function Isi({ item }: Readonly<{ item: Peringatan }>) {
   return (
      <>
         {item.tingkat === "penting" ? (
            <TriangleAlert className="size-4 shrink-0 text-amber-600 dark:text-amber-400" aria-label="Perlu perhatian" />
         ) : (
            <Info className="text-muted-foreground size-4 shrink-0" aria-label="Informasi" />
         )}
         <span className="min-w-0 flex-1">{item.pesan}</span>
      </>
   );
}

export default function DaftarPeringatan({ daftar }: Readonly<{ daftar: Peringatan[] }>) {
   if (daftar.length === 0) return null;

   return (
      <Card size="sm" className="gap-0 divide-y py-1">
         {daftar.map((item) =>
            item.prodi ? (
               <Collapsible key={item.id} className="group px-4">
                  <CollapsibleTrigger className="focus-visible:ring-ring/50 flex min-h-11 w-full py-2 cursor-pointer items-center gap-3 rounded-md text-left outline-none focus-visible:ring-3">
                     <Isi item={item} />
                     <span className="text-muted-foreground hidden sm:inline">Lihat prodi</span>
                     <ChevronDown className="text-muted-foreground size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180" />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                     <ul className="grid gap-x-8 gap-y-1.5 pt-1 pb-4 pl-7 md:grid-cols-2">
                        {item.prodi.map((prodi) => (
                           <li key={prodi.nama} className="flex justify-between gap-3">
                              <span className="min-w-0">{prodi.nama}</span>
                              <span className="text-muted-foreground shrink-0 tabular-nums">{formatTanggal(prodi.tanggal)}</span>
                           </li>
                        ))}
                     </ul>
                  </CollapsibleContent>
               </Collapsible>
            ) : (
               <div key={item.id} className="flex min-h-11 items-center gap-3 px-4 py-2">
                  <Isi item={item} />
               </div>
            ),
         )}
      </Card>
   );
}
