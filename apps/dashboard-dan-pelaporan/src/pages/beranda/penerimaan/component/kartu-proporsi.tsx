import KartuBagian from "../../component/kartu-bagian";
import { formatAngka } from "../../utils";
import type { Irisan } from "../utils";
import DonatProporsi from "./donat-proporsi";

type Props = { judul: string; info: string; periode: string; irisan: Irisan[] };

export default function KartuProporsi({ judul, info, periode, irisan }: Readonly<Props>) {
   return (
      <KartuBagian judul={judul} info={info} periode={periode}>
         {irisan.some(({ jumlah }) => jumlah > 0) ? (
            <>
               <DonatProporsi judul={judul} irisan={irisan} />
               <ul className="divide-y border-t">
                  {irisan.map(({ id, nama, jumlah, warna }) => (
                     <li key={id} className="flex items-center gap-2 py-2.5">
                        <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: warna }} aria-hidden="true" />
                        <span className="min-w-0 flex-1">{nama}</span>
                        <span className="font-medium tabular-nums">{formatAngka(jumlah)}</span>
                     </li>
                  ))}
               </ul>
            </>
         ) : (
            <p className="text-muted-foreground">Belum ada peminat pada periode ini.</p>
         )}
      </KartuBagian>
   );
}
