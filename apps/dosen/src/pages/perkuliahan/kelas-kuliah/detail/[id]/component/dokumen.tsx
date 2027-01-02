import { ExternalLink } from "lucide-react";

export function Dokumen({ dokumen }: { dokumen: string | null }) {
   // Diisi bebas di aplikasi akademik, jadi alamat seperti "javascript:" tidak boleh menjadi tautan.
   if (!dokumen || !/^https?:\/\//i.test(dokumen)) return <span className="wrap-anywhere">{dokumen || "-"}</span>;

   return (
      <a href={dokumen} target="_blank" rel="noreferrer" className="wrap-anywhere underline underline-offset-4">
         {dokumen} <ExternalLink className="inline size-4" aria-label="(buka di tab baru)" />
      </a>
   );
}
