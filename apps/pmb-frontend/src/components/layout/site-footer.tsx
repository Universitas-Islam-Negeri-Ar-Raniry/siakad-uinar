import { ArrowUpIcon, AtSignIcon, MailIcon, MapPinIcon, MessageCircleIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { site, nav, navLainnya } from "@/lib/content/site";
import PageContainer from "./page-container";
import Logo from "./logo";

export default function SiteFooter() {
   return (
      <footer className="mt-16 border-t bg-muted/40">
         <PageContainer className="grid gap-10 py-12 md:grid-cols-3">
            <div className="space-y-3">
               <Logo />
               <p className="max-w-xs text-sm text-muted-foreground">
                  Informasi penerimaan mahasiswa baru {site.institusi}.
               </p>
            </div>

            <nav aria-label="Tautan footer" className="grid grid-cols-2 gap-2 text-sm">
               {[...nav, ...navLainnya].map((item) => (
                  <Link key={item.to} to={item.to} className="text-muted-foreground hover:text-foreground">
                     {item.label}
                  </Link>
               ))}
            </nav>

            <address className="space-y-2.5 text-sm not-italic text-muted-foreground">
               <a href={site.whatsapp.url} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 hover:text-foreground">
                  <MessageCircleIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <span>
                     {site.whatsapp.label}
                     <span className="block text-xs">{site.jamLayanan}</span>
                  </span>
               </a>
               <a href={`mailto:${site.email}`} className="flex items-center gap-2 hover:text-foreground">
                  <MailIcon className="size-4 shrink-0" aria-hidden />
                  {site.email}
               </a>
               <a href={site.instagram.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-foreground">
                  <AtSignIcon className="size-4 shrink-0" aria-hidden />
                  {site.instagram.label}
               </a>
               <p className="flex items-start gap-2">
                  <MapPinIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
                  {site.alamat}
               </p>
            </address>
         </PageContainer>

         <div className="border-t">
            <PageContainer className="flex items-center justify-between pt-4 pb-20 text-xs text-muted-foreground sm:pb-24">
               <span>© {new Date().getFullYear()} {site.institusi}</span>
               <button
                  type="button"
                  onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                  className="flex items-center gap-1 hover:text-foreground"
               >
                  Kembali ke atas
                  <ArrowUpIcon className="size-3.5" aria-hidden />
               </button>
            </PageContainer>
         </div>
      </footer>
   );
}
