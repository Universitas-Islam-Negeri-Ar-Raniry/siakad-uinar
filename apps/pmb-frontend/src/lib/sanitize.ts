import DOMPurify from "dompurify";
import { decode } from "html-entities";

export const sanitizeRichText = (html?: string | null): string => {
   if (!html) return "";

   return DOMPurify.sanitize(decode(html));
};
