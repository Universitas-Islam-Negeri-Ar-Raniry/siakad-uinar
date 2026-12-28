import { useState } from "react";
import { DownloadIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import FormAlert from "@/components/auth/form-alert";
import { pesanGalat, unduhKartu } from "@/lib/portal/api";

export default function KartuPeserta({
   idPendaftar,
   kartu,
   final,
}: {
   idPendaftar: string;
   kartu: { tersedia: boolean; alasan: string | null };
   final: boolean;
}) {
   const [sibuk, setSibuk] = useState(false);
   const [galat, setGalat] = useState<string | null>(null);

   const buka = async () => {
      setGalat(null);
      setSibuk(true);
      try {
         await unduhKartu(idPendaftar);
      } catch (error) {
         setGalat(pesanGalat(error));
      } finally {
         setSibuk(false);
      }
   };

   // Belum tersedia adalah keadaan menunggu, bukan galat: tampil sebagai info, dan hanya setelah finalisasi.
   if (!kartu.tersedia) {
      if (!final) return null;
      return (
         <p role="status" className="rounded-2xl border p-4 text-sm text-muted-foreground">
            Kartu peserta belum tersedia: {(kartu.alasan ?? "menunggu panitia.").replace(/^./, (c) => c.toLowerCase())}
         </p>
      );
   }

   return (
      <div className="flex flex-col items-start gap-3 rounded-2xl border p-4">
         <p className="text-sm text-muted-foreground">Kartu peserta sudah dapat diunduh.</p>
         <Button type="button" onClick={buka} disabled={sibuk}>
            {sibuk ? <Spinner /> : <DownloadIcon />}
            Unduh kartu peserta
         </Button>
         <FormAlert message={galat} />
      </div>
   );
}
