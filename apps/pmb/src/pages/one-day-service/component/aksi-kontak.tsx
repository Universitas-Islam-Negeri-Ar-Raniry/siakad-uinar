import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Mail, MessageCircle, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { tautanWhatsApp } from "../utils";

type Props = { nama: string; handphone?: string | null; telepon?: string | null; email?: string | null };

type PropsTombol = { href: string | null; label: string; jenis: string; tujuan: string | null; children: ReactNode };

function TombolKontak({ href, label, jenis, tujuan, children }: Readonly<PropsTombol>) {
   const luar = href?.startsWith("http");
   return (
      <Tooltip>
         <TooltipTrigger asChild>
            {href ? (
               <Button variant="outline" size="icon" asChild>
                  <a href={href} aria-label={label} {...(luar ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                     {children}
                  </a>
               </Button>
            ) : (
               // Tombol disabled tidak memicu event pointer, jadi tooltip dipasang di pembungkusnya.
               <span tabIndex={0} className="inline-flex">
                  <Button variant="outline" size="icon" disabled aria-label={`${label} (tidak tersedia)`}>
                     {children}
                  </Button>
               </span>
            )}
         </TooltipTrigger>
         <TooltipContent>{href && tujuan ? `${jenis}: ${tujuan}` : `${jenis} tidak tersedia`}</TooltipContent>
      </Tooltip>
   );
}

/** Tombol hubungi lewat WhatsApp, telepon, dan email; tombol tanpa tujuan dinonaktifkan. */
export default function AksiKontak({ nama, handphone, telepon, email }: Readonly<Props>) {
   const nomor = handphone || telepon || "";
   const nomorTelepon = nomor.replace(/[^\d+]/g, "");
   return (
      <div className="flex gap-1">
         <TombolKontak href={tautanWhatsApp(handphone, nama)} label={`WhatsApp ${nama}`} jenis="WhatsApp" tujuan={handphone ?? null}>
            <MessageCircle aria-hidden />
         </TombolKontak>
         <TombolKontak href={nomorTelepon ? `tel:${nomorTelepon}` : null} label={`Telepon ${nama}`} jenis="Telepon" tujuan={nomor || null}>
            <Phone aria-hidden />
         </TombolKontak>
         <TombolKontak href={email ? `mailto:${email}` : null} label={`Email ${nama}`} jenis="Email" tujuan={email ?? null}>
            <Mail aria-hidden />
         </TombolKontak>
      </div>
   );
}
