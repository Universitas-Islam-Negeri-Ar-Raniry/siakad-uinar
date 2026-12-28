import { FieldGroup, FieldLegend, FieldSet } from "@/components/ui/field";
import type { SebaranKelas } from "@/lib/types/sebaran_kelas";
import { joinNullable } from "@/lib/utils";

const groupByFakultas = (sebaran_kelas: SebaranKelas[]) =>
   Object.values(
      sebaran_kelas.reduce<
         Record<
            string,
            {
               id_fakultas: string;
               nama_fakultas: string;
               data: SebaranKelas[];
            }
         >
      >((acc, item) => {
         const { id_fakultas, fakultas } = item.program_studi;

         acc[id_fakultas] ??= {
            id_fakultas,
            nama_fakultas: fakultas.nama,
            data: [],
         };

         acc[id_fakultas].data.push(item);

         return acc;
      }, {}),
   );

export default function SebaranKelas({ content }: { content: SebaranKelas[] }) {
   const grouped = groupByFakultas(content);

   return (
      <FieldSet className="mt-4">
         <FieldLegend>Sebaran Kelas</FieldLegend>
         <FieldGroup className="gap-1">
            <div className="ml-6 space-y-2">
               {grouped.map((item, index) => {
                  return (
                     <div key={item.id_fakultas} className={index !== 0 ? "mt-4" : ""}>
                        <div className="flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50">
                           {item.nama_fakultas}
                        </div>
                        <div className="ml-6 mt-1 grid grid-cols-2 gap-x-10 gap-y-1">
                            {item.data.map((prodi) => {
                               return (
                                  <div
                                     className="flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
                                     key={prodi.program_studi.nama}
                                 >
                                    {joinNullable(prodi.program_studi.tingkat_pend.jenjang, prodi.program_studi.nama)}
                                 </div>
                              );
                           })}
                        </div>
                     </div>
                  );
               })}
            </div>
         </FieldGroup>
      </FieldSet>
   );
}
