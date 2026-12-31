import { sanitizeRichText } from "@/lib/sanitize";

/** Teks dari editor aplikasi akademik; tersimpan sebagai HTML yang di-encode. */
export function RichText({ html }: Readonly<{ html?: string | null }>) {
   const isi = sanitizeRichText(html);

   return isi ? <div dangerouslySetInnerHTML={{ __html: isi }} /> : "-";
}
