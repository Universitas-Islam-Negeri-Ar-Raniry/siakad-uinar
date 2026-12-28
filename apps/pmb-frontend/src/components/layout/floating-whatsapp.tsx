import { MessageCircleIcon } from "lucide-react";
import { site } from "@/lib/content/site";

export default function FloatingWhatsapp() {
   return (
      <a
         href={site.whatsapp.url}
         target="_blank"
         rel="noopener noreferrer"
         aria-label="Hubungi PMB via WhatsApp"
         className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-full bg-[#187a42] px-4 py-3 text-sm font-medium text-white shadow-lg transition hover:bg-[#12663a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#187a42] sm:right-6 sm:bottom-6"
      >
         <MessageCircleIcon className="size-5" aria-hidden />
         <span className="hidden sm:inline">Butuh bantuan?</span>
      </a>
   );
}
