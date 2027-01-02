import { sanitizeRichText } from "@/lib/sanitize";

/** Teks dari editor di aplikasi akademik. Isinya HTML, jadi selalu dibersihkan dulu. */
export function RichText({ html }: { html: string | null }) {
   if (!html) return "-";

   return (
      <div
         className="space-y-2 wrap-break-word [&_:is(h1,h2,h3,h4,h5,h6)]:font-semibold [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5"
         dangerouslySetInnerHTML={{ __html: sanitizeRichText(html) }}
      />
   );
}

/** Teks berbahasa Indonesia, diikuti terjemahan Inggrisnya bila ada. */
export function RichTextDwibahasa({ id, en }: { id: string; en: string | null }) {
   return (
      <div className="space-y-2">
         <RichText html={id} />
         {en && (
            <div lang="en" className="border-t pt-2 italic">
               <RichText html={en} />
            </div>
         )}
      </div>
   );
}
