import type { Pengguna } from "@/lib/types/pengguna";
import { joinNullable } from "@/lib/utils";

export default function ProgramStudi({ content }: { content: Pengguna }) {
   const daftar = content.pengguna_program_studi ?? [];

   if (daftar.length === 0) {
      return null;
   }

   const perFakultas = new Map<string, typeof daftar>();
   for (const item of daftar) {
      const fakultas = item.program_studi.fakultas.nama;
      perFakultas.set(fakultas, [...(perFakultas.get(fakultas) ?? []), item]);
   }

   return (
      <section className="mt-4 flex flex-col gap-3">
         <h2 className="text-base font-medium">Program Studi ({daftar.length})</h2>
         <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[...perFakultas].map(([fakultas, items]) => (
               <div key={fakultas} className="rounded-2xl border p-4">
                  <h3 className="text-sm font-medium">{fakultas}</h3>
                  <ul className="mt-2 flex flex-col gap-1 text-sm text-muted-foreground">
                     {items.map(({ id_program_studi, program_studi }) => (
                        <li key={id_program_studi}>{joinNullable(program_studi.tingkat_pend.jenjang, program_studi.nama)}</li>
                     ))}
                  </ul>
               </div>
            ))}
         </div>
      </section>
   );
}
