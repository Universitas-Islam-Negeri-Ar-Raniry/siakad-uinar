import _ from "lodash";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type ProgramStudiYudisiumCellProps = {
   programStudiYudisium: Array<{
      program_studi: {
         nama: string;
         tingkat_pend: {
            jenjang: string;
         };
      };
   }>;
};

export function ProgramStudiYudisiumCell({ programStudiYudisium }: ProgramStudiYudisiumCellProps) {
   const [expanded, setExpanded] = useState<Record<string, boolean>>({});

   if (programStudiYudisium.length === 0) {
      return "-";
   }

   const grouped = _.groupBy(programStudiYudisium, (item) => item.program_studi.tingkat_pend.jenjang);

   const limit = 3;

   const toggleExpanded = (jenjang: string) => {
      setExpanded((prev) => ({
         ...prev,
         [jenjang]: !prev[jenjang],
      }));
   };

   return (
      <div className="flex flex-col gap-3">
         {_.map(grouped, (items, jenjang) => {
            const isExpanded = expanded[jenjang];
            const visibleItems = isExpanded ? items : _.take(items, limit);

            const remainingCount = items.length - limit;

            return (
               <div key={jenjang}>
                  <div className="mb-1 font-semibold">{jenjang}</div>

                  <ul className="ml-4 list-disc">
                     {_.map(visibleItems, (item) => (
                        <li key={item.program_studi.nama}>{item.program_studi.nama}</li>
                     ))}
                  </ul>

                  {items.length > limit && (
                     <Button type="button" variant="link" size="sm" className="h-auto p-0" onClick={() => toggleExpanded(jenjang)}>
                        {isExpanded ? "Tampilkan lebih sedikit" : `+ ${remainingCount} lainnya`}
                     </Button>
                  )}
               </div>
            );
         })}
      </div>
   );
}
