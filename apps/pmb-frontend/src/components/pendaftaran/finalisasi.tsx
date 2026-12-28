import { useState } from "react";
import { CheckCircle2Icon, CircleIcon, DownloadIcon, LockIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import FormAlert from "@/components/auth/form-alert";
import { galatField, pesanGalat, unduhBuktiFinalisasi, useSimpan } from "@/lib/portal/api";
import type { DetailPendaftaran } from "@/lib/portal/types";
import { daftarKelengkapan } from "@/lib/portal/kelengkapan";
import Ringkasan from "./ringkasan";


export default function Finalisasi({ idPendaftar, data }: { idPendaftar: string; data: DetailPendaftaran }) {
   const simpan = useSimpan<undefined>(`/${idPendaftar}/finalisasi`, "POST");
   const [yakin, setYakin] = useState(false);
   const [unduhGalat, setUnduhGalat] = useState<string | null>(null);
   const [mengunduh, setMengunduh] = useState(false);
   const daftar = daftarKelengkapan(data);
   const lengkap = daftar.every((d) => d.selesai);
   const final = data.pendaftar.finalisasi_data === "IYA";
   const errors = Object.values(galatField(simpan.error));

   const unduh = async () => {
      setUnduhGalat(null);
      setMengunduh(true);
      try {
         await unduhBuktiFinalisasi(idPendaftar);
      } catch (error) {
         setUnduhGalat(pesanGalat(error));
      } finally {
         setMengunduh(false);
      }
   };

   return (
      <div className="space-y-5">
         <Ringkasan idPendaftar={idPendaftar} data={data} />
         <ul className="space-y-2">
            {daftar.map((d) => (
               <li key={d.kunci} className="flex items-center gap-2 text-sm">
                  {d.selesai ? <CheckCircle2Icon className="size-4 text-primary" aria-hidden /> : <CircleIcon className="size-4 text-muted-foreground" aria-hidden />}
                  <span className={d.selesai ? "" : "text-muted-foreground"}>{d.label}</span>
                  <span className="sr-only">{d.selesai ? "lengkap" : "belum lengkap"}</span>
               </li>
            ))}
         </ul>

         {final ? (
            <div className="space-y-3">
               <FormAlert tone="success" message={`Data pendaftaran sudah difinalisasi. Simpan kode pendaftar Anda: ${data.pendaftar.kode_pendaftar}.`} />
               <Button type="button" variant="outline" onClick={() => void unduh()} disabled={mengunduh}>
                  {mengunduh ? <Spinner /> : <DownloadIcon />}
                  Unduh bukti finalisasi
               </Button>
               <FormAlert message={unduhGalat} />
            </div>
         ) : data.terkunci ? (
            <FormAlert message={data.terkunci} />
         ) : (
            <div className="space-y-4 rounded-2xl border p-4">
               <p className="flex items-start gap-2 text-sm">
                  <LockIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
                  Setelah difinalisasi, data tidak dapat diubah lagi. Periksa kembali semua isian sebelum melanjutkan.
               </p>
               <Field orientation="horizontal" data-disabled={!lengkap || undefined}>
                  <Checkbox id="pernyataan-finalisasi" checked={yakin} onCheckedChange={(v) => setYakin(v === true)} disabled={!lengkap} />
                  <FieldLabel htmlFor="pernyataan-finalisasi" className="font-normal">
                     Saya menyatakan data yang saya isi benar dan dapat dipertanggungjawabkan.
                  </FieldLabel>
               </Field>
               <FormAlert message={simpan.isError ? [pesanGalat(simpan.error), ...errors].join(" ") : null} />
               <Button type="button" disabled={!lengkap || !yakin || simpan.isPending} onClick={() => simpan.mutate(undefined)}>
                  {simpan.isPending && <Spinner />}
                  Finalisasi data
               </Button>
               {!lengkap && <p className="text-xs text-muted-foreground">Lengkapi semua bagian di atas untuk dapat memfinalisasi.</p>}
            </div>
         )}
      </div>
   );
}
