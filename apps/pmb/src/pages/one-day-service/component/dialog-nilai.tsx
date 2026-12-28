import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { apiClient } from "@/hooks/apiClient";
import { queryClient } from "@/hooks/queryClient";
import { useId, useState } from "react";
import { toast } from "sonner";
import { endpoint, URL_RINGKASAN, galatNilai, isianAwal, perubahanNilai, type IsianTahapan, type PesertaSeleksiRow, type TahapanPeserta } from "../utils";

type Props = { peserta: PesertaSeleksiRow | null; open: boolean; onOpenChange: (open: boolean) => void };

const PILIHAN_HADIR = [
   { value: "IYA", label: "Hadir" },
   { value: "TIDAK", label: "Tidak hadir" },
] as const;

function BarisTahapan({
   tahapan,
   isian,
   onChange,
   terkunci,
}: {
   tahapan: TahapanPeserta;
   isian: IsianTahapan;
   onChange: (isian: IsianTahapan) => void;
   terkunci: boolean;
}) {
   const id = useId();
   const galat = galatNilai(isian.nilai);
   const nilaiAktif = !terkunci && isian.hadir === true;
   return (
      <fieldset className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[1fr_auto]">
         <legend className="px-1 text-sm font-medium">
            {tahapan.nama}
            {tahapan.wajib && <span className="text-muted-foreground"> · wajib</span>}
         </legend>
         <RadioGroup
            className="flex flex-wrap gap-4"
            value={isian.hadir === null ? "" : isian.hadir ? "IYA" : "TIDAK"}
            onValueChange={(v) => onChange({ ...isian, hadir: v === "IYA" })}
            disabled={terkunci}
            aria-label={`Kehadiran ${tahapan.nama}`}
         >
            {PILIHAN_HADIR.map((p) => (
               <div key={p.value} className="flex items-center gap-2">
                  <RadioGroupItem id={`${id}-${p.value}`} value={p.value} />
                  <Label htmlFor={`${id}-${p.value}`}>{p.label}</Label>
               </div>
            ))}
            {isian.hadir === null && <span className="text-sm text-muted-foreground">Belum diisi</span>}
         </RadioGroup>
         {tahapan.bernilai && (
            <div className="flex flex-col gap-1">
               <Label htmlFor={`${id}-nilai`} className="sr-only">
                  Nilai {tahapan.nama}
               </Label>
               <Input
                  id={`${id}-nilai`}
                  type="number"
                  inputMode="decimal"
                  min={0}
                  max={100}
                  step={0.01}
                  placeholder="Nilai 0–100"
                  className="w-32 tabular-nums"
                  value={isian.nilai}
                  disabled={!nilaiAktif}
                  aria-invalid={galat ? true : undefined}
                  aria-describedby={galat ? `${id}-galat` : undefined}
                  onChange={(e) => onChange({ ...isian, nilai: e.target.value })}
               />
               {galat && (
                  <p id={`${id}-galat`} className="text-sm text-destructive">
                     {galat}
                  </p>
               )}
            </div>
         )}
      </fieldset>
   );
}

function FormNilai({ peserta, onSelesai }: { peserta: PesertaSeleksiRow; onSelesai: () => void }) {
   const [isian, setIsian] = useState<Record<string, IsianTahapan>>(() =>
      Object.fromEntries(peserta.tahapan.map((t) => [t.id_jadwal, isianAwal(t)])),
   );
   const [menyimpan, setMenyimpan] = useState(false);
   const adaGalat = Object.values(isian).some((i) => i.hadir === true && galatNilai(i.nilai) !== null);
   const perubahan = perubahanNilai(peserta.tahapan, isian);

   const simpan = async () => {
      setMenyimpan(true);
      try {
         // Satu permintaan per tahapan ke endpoint nilai jadwal seleksi; berhenti di galat pertama (apiClient menampilkan pesannya).
         for (const p of perubahan) {
            await apiClient(`/pengaturan/jadwal-seleksi/${p.id_jadwal}/nilai`, {
               method: "PUT",
               body: JSON.stringify({ data: [{ id_pendaftar: peserta.id, hadir: p.hadir, nilai: p.nilai }] }),
            });
         }
         toast.success("Nilai seleksi disimpan.");
         await queryClient.invalidateQueries({ queryKey: [`${endpoint}/peserta-seleksi`] });
         void queryClient.invalidateQueries({ queryKey: [URL_RINGKASAN] });
         onSelesai();
      } catch {
         await queryClient.invalidateQueries({ queryKey: [`${endpoint}/peserta-seleksi`] });
         void queryClient.invalidateQueries({ queryKey: [URL_RINGKASAN] });
      } finally {
         setMenyimpan(false);
      }
   };

   return (
      <>
         {peserta.terkunci && <p className="text-sm text-muted-foreground">Nilai terkunci karena kelulusan sudah diumumkan.</p>}
         <div className="flex flex-col gap-3">
            {peserta.tahapan.map((t) => (
               <BarisTahapan
                  key={t.id_jadwal}
                  tahapan={t}
                  isian={isian[t.id_jadwal]}
                  terkunci={peserta.terkunci}
                  onChange={(baru) => setIsian((prev) => ({ ...prev, [t.id_jadwal]: baru }))}
               />
            ))}
         </div>
         {!peserta.terkunci && (
            <DialogFooter>
               <Button onClick={() => void simpan()} disabled={menyimpan || adaGalat || perubahan.length === 0}>
                  {menyimpan && <Spinner />} Simpan nilai
               </Button>
            </DialogFooter>
         )}
      </>
   );
}

/** Input kehadiran dan nilai per tahapan seleksi satu peserta ODS. Kelulusan tetap ditetapkan di modul kelulusan. */
export default function DialogNilai({ peserta, open, onOpenChange }: Readonly<Props>) {
   return (
      <Dialog open={open} onOpenChange={onOpenChange}>
         <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
            <DialogHeader>
               <DialogTitle>Nilai seleksi {peserta?.nama_mahasiswa}</DialogTitle>
               <DialogDescription className="font-mono tabular-nums">{peserta?.kode_pendaftar}</DialogDescription>
            </DialogHeader>
            {peserta && <FormNilai key={peserta.id} peserta={peserta} onSelesai={() => onOpenChange(false)} />}
         </DialogContent>
      </Dialog>
   );
}
