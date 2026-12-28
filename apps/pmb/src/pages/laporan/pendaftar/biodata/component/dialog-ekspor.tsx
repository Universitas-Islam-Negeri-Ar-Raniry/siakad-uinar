import EksporXlsxButton from "@/components/ekspor-xlsx-button";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Download } from "lucide-react";
import { useId, useState } from "react";
import { endpoint, type OpsiBiodata, type Params } from "../utils";

type Props = Readonly<{ params: Params; opsi: Partial<OpsiBiodata> }>;

/** Tombol Export Excel dengan pilihan kolom. Pilihan bertahan selama halaman terbuka. */
export default function DialogEkspor({ params, opsi }: Props) {
   const id = useId();
   const [open, setOpen] = useState(false);
   const [pilihan, setPilihan] = useState<string[] | null>(null);

   const grup = opsi.kolom_ekspor ?? [];
   const semua = grup.flatMap((g) => g.kolom.map((k) => k.value));
   const dipilih = new Set(pilihan ?? opsi.kolom_bawaan ?? []);

   const ubah = (kunci: string[], pilih: boolean) => setPilihan(semua.filter((k) => (kunci.includes(k) ? pilih : dipilih.has(k))));

   return (
      <Dialog open={open} onOpenChange={setOpen}>
         <DialogTrigger asChild>
            <Button variant="outline" disabled={semua.length === 0}>
               <Download aria-hidden /> Export Excel
            </Button>
         </DialogTrigger>
         <DialogContent className="max-h-[90dvh] grid-rows-[auto_auto_minmax(0,1fr)_auto] gap-4 sm:max-w-4xl">
            <DialogHeader>
               <DialogTitle>Pilih kolom Excel</DialogTitle>
               <DialogDescription>Baris yang diekspor mengikuti filter yang sedang dipakai.</DialogDescription>
            </DialogHeader>
            <div className="flex flex-wrap items-center gap-2">
               <Button size="sm" variant="outline" onClick={() => setPilihan(semua)}>
                  Pilih semua
               </Button>
               <Button size="sm" variant="outline" onClick={() => setPilihan([])}>
                  Kosongkan
               </Button>
               <Button size="sm" variant="outline" onClick={() => setPilihan(null)}>
                  Kolom bawaan
               </Button>
               <span className="ml-auto text-sm text-muted-foreground tabular-nums" aria-live="polite">
                  {dipilih.size} dari {semua.length} kolom dipilih
               </span>
            </div>
            <div className="-mx-2 overflow-y-auto px-2">
               <div className="gap-4 sm:columns-2 lg:columns-3">
                  {grup.map((g, i) => {
                     const kunci = g.kolom.map((k) => k.value);
                     const jumlah = kunci.filter((k) => dipilih.has(k)).length;
                     const idGrup = `${id}-${i}`;
                     return (
                        <fieldset
                           key={g.grup}
                           aria-labelledby={`${idGrup}-label`}
                           className="mb-4 break-inside-avoid rounded-lg border p-3"
                        >
                           <div className="mb-2 flex items-center gap-2 border-b pb-2">
                              <Checkbox
                                 id={idGrup}
                                 className="data-[state=indeterminate]:opacity-50"
                                 checked={jumlah === kunci.length ? true : jumlah > 0 ? "indeterminate" : false}
                                 onCheckedChange={() => ubah(kunci, jumlah < kunci.length)}
                              />
                              <label id={`${idGrup}-label`} htmlFor={idGrup} className="flex-1 cursor-pointer text-sm font-medium">
                                 {g.grup}
                              </label>
                              <span className="text-xs text-muted-foreground tabular-nums">
                                 {jumlah}/{kunci.length}
                              </span>
                           </div>
                           <ul>
                              {g.kolom.map((k) => (
                                 <li key={k.value} className="flex items-center gap-2">
                                    <Checkbox
                                       id={`${id}-${k.value}`}
                                       checked={dipilih.has(k.value)}
                                       onCheckedChange={(nilai) => ubah([k.value], nilai === true)}
                                    />
                                    <label htmlFor={`${id}-${k.value}`} className="flex-1 cursor-pointer py-1 text-sm">
                                       {k.label}
                                    </label>
                                 </li>
                              ))}
                           </ul>
                        </fieldset>
                     );
                  })}
               </div>
            </div>
            <DialogFooter>
               <Button variant="ghost" onClick={() => setOpen(false)}>
                  Batal
               </Button>
               <EksporXlsxButton
                  endpoint={endpoint}
                  params={{ ...params, kolom: semua.filter((k) => dipilih.has(k)).join(",") }}
                  namaBerkas="biodata-pendaftar.xlsx"
                  label="Unduh Excel"
                  variant="default"
                  disabled={dipilih.size === 0}
                  onSelesai={() => setOpen(false)}
               />
            </DialogFooter>
         </DialogContent>
      </Dialog>
   );
}
