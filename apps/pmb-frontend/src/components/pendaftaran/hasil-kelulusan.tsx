import { useState } from "react";
import { DownloadIcon, PartyPopperIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import FormAlert from "@/components/auth/form-alert";
import { pesanGalat, unduhBuktiDiterima } from "@/lib/portal/api";
import type { HasilKelulusan as Hasil } from "@/lib/portal/types";

export default function HasilKelulusan({ idPendaftar, kelulusan }: { idPendaftar: string; kelulusan: Hasil }) {
   const [sibuk, setSibuk] = useState(false);
   const [galat, setGalat] = useState<string | null>(null);

   if (!kelulusan.diumumkan) return null;

   if (!kelulusan.diterima) {
      return (
         <section className="rounded-2xl border p-4">
            <h2 className="font-medium">Hasil seleksi</h2>
            <p className="mt-1 text-sm text-muted-foreground">Anda belum diterima pada periode ini.</p>
         </section>
      );
   }

   const unduh = async () => {
      setGalat(null);
      setSibuk(true);
      try {
         await unduhBuktiDiterima(idPendaftar);
      } catch (error) {
         setGalat(pesanGalat(error));
      } finally {
         setSibuk(false);
      }
   };

   return (
      <section className="flex flex-col items-start gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/5 p-4">
         <div className="flex items-start gap-3">
            <PartyPopperIcon className="mt-0.5 size-5 shrink-0 text-emerald-600" aria-hidden />
            <div>
               <h2 className="font-medium">Hasil seleksi</h2>
               <p className="mt-1 text-sm">
                  Selamat, Anda diterima di Program Studi {kelulusan.prodi} ({kelulusan.jenis_program}).
               </p>
            </div>
         </div>
         <Button type="button" onClick={() => void unduh()} disabled={sibuk}>
            {sibuk ? <Spinner /> : <DownloadIcon />}
            Unduh bukti diterima
         </Button>
         <FormAlert message={galat} />
      </section>
   );
}
