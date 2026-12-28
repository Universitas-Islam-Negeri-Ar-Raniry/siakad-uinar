import type { DosenPembimbingTa } from "@/lib/types/dosen_pembimbing_ta";
import { joinNullable } from "@/lib/utils";

export default function DaftarPembimbing({ content }: { content: DosenPembimbingTa[] }) {
   return (
      <div>
         <h2 className="font-bold">Pembimbing</h2>
         <ol className="list-decimal list-inside">
            {content?.map((item) => (
               <li key={item.nip}>
                  <span>{joinNullable(item?.nip, item?.nama)}</span>
               </li>
            ))}
         </ol>
      </div>
   );
}
