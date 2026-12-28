import { useState } from "react";
import { ArrowDownIcon, ArrowUpIcon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import FormAlert from "@/components/auth/form-alert";
import Pilihan from "@/components/pilihan";
import { pesanGalat, useAksi } from "@/lib/portal/api";
import type { DetailPendaftaran } from "@/lib/portal/types";

const labelProdi = (p: { nama: string; tingkat_pend: { jenjang: string } }) => `${p.tingkat_pend.jenjang} ${p.nama}`;
const itemProdi = (p: { id: string | number; nama: string; tingkat_pend: { jenjang: string } }) => ({ value: String(p.id), label: labelProdi(p) });

export default function PilihanProdi({
   idPendaftar,
   data,
   terkunci,
   onLanjut,
}: {
   idPendaftar: string;
   data: DetailPendaftaran;
   terkunci: boolean;
   onLanjut?: () => void;
}) {
   const aksi = useAksi();
   const [baru, setBaru] = useState("");
   const { pilihan, prodi_tersedia, jumlah_pilihan, jumlah_pilihan_wajib } = data;
   const dipilih = new Set(pilihan.map((p) => p.id_program_studi));
   const tersisa = prodi_tersedia.filter((p) => !dipilih.has(p.id));
   const base = `/${idPendaftar}/pilihan-prodi`;
   const sibuk = aksi.isPending;
   const kurang = jumlah_pilihan_wajib - pilihan.length;

   const tukar = (i: number, j: number) => {
      const urutan = pilihan.map((p) => p.id);
      [urutan[i], urutan[j]] = [urutan[j], urutan[i]];
      aksi.mutate({ path: `${base}/urutan`, method: "PUT", body: { urutan } });
   };

   return (
      <div className="space-y-5">
         <p className="text-sm text-muted-foreground">
            Pilih minimal {jumlah_pilihan_wajib} dan maksimal {jumlah_pilihan} program studi. Pilihan pertama adalah prioritas utama.
         </p>

         {pilihan.length === 0 ? (
            <p className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">Belum ada pilihan program studi.</p>
         ) : (
            <ol className="space-y-2">
               {pilihan.map((p, i) => (
                  <li key={p.id} className="flex flex-wrap items-center gap-2 rounded-2xl border p-3">
                     <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{p.pilihan_ke}</span>
                     {terkunci ? (
                        <span className="flex-1 text-sm font-medium">{labelProdi(p.program_studi)}</span>
                     ) : (
                        <Pilihan
                           label={`Program studi pilihan ${p.pilihan_ke}`}
                           items={[p.program_studi, ...tersisa].map(itemProdi)}
                           value={String(p.id_program_studi)}
                           onChange={(v) => aksi.mutate({ path: `${base}/${p.id}`, method: "PUT", body: { id_program_studi: v } })}
                           placeholderCari="Cari program studi…"
                           disabled={sibuk}
                           className="w-auto min-w-0 flex-1"
                        />
                     )}
                     {!terkunci && (
                        <div className="flex gap-1">
                           <Button type="button" size="icon" variant="ghost" aria-label="Naikkan" disabled={sibuk || i === 0} onClick={() => tukar(i, i - 1)}>
                              <ArrowUpIcon aria-hidden />
                           </Button>
                           <Button type="button" size="icon" variant="ghost" aria-label="Turunkan" disabled={sibuk || i === pilihan.length - 1} onClick={() => tukar(i, i + 1)}>
                              <ArrowDownIcon aria-hidden />
                           </Button>
                           <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              aria-label="Hapus pilihan"
                              disabled={sibuk || pilihan.length <= jumlah_pilihan_wajib}
                              title={pilihan.length <= jumlah_pilihan_wajib ? "Ganti program studinya bila ingin mengubah pilihan wajib." : undefined}
                              onClick={() => aksi.mutate({ path: `${base}/${p.id}`, method: "DELETE" })}
                           >
                              <Trash2Icon aria-hidden />
                           </Button>
                        </div>
                     )}
                  </li>
               ))}
            </ol>
         )}

         {!terkunci && pilihan.length < jumlah_pilihan && (
            <form
               className="flex flex-col gap-2 sm:flex-row"
               onSubmit={(ev) => {
                  ev.preventDefault();
                  if (!baru) return;
                  aksi.mutate({ path: base, method: "POST", body: { id_program_studi: baru } }, { onSuccess: () => setBaru("") });
               }}
            >
               <Pilihan
                  label="Tambah program studi"
                  items={tersisa.map(itemProdi)}
                  value={baru}
                  onChange={setBaru}
                  placeholder="Pilih program studi…"
                  placeholderCari="Cari program studi…"
                  disabled={sibuk}
                  className="min-w-0 sm:flex-1"
               />
               <Button type="submit" disabled={sibuk || !baru}>
                  {sibuk && <Spinner />}
                  Tambah pilihan {pilihan.length + 1}
               </Button>
            </form>
         )}

         <FormAlert message={aksi.isError ? pesanGalat(aksi.error) : null} />
         {!terkunci && kurang > 0 && (
            <FormAlert message={`${kurang} pilihan program studi wajib belum diisi. Lengkapi dulu sebelum lanjut ke finalisasi.`} />
         )}
         {onLanjut && (
            <Button type="button" variant="outline" onClick={onLanjut} disabled={!terkunci && (sibuk || kurang > 0)}>
               Lanjut ke finalisasi
            </Button>
         )}
      </div>
   );
}
