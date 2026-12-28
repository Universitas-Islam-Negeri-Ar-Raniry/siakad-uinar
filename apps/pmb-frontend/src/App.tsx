import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Routes from "@/pages/routes";
import SiteHeader from "@/components/layout/site-header";
import SiteFooter from "@/components/layout/site-footer";
import FloatingWhatsapp from "@/components/layout/floating-whatsapp";
import { seoUntukPath, setPageSeo } from "@/lib/seo";

export default function App() {
   const { pathname } = useLocation();

   useEffect(() => {
      window.scrollTo(0, 0);
      const seo = seoUntukPath(pathname);
      setPageSeo(seo.title, seo.description);
   }, [pathname]);

   return (
      <div className="flex min-h-svh flex-col bg-background text-foreground">
         <SiteHeader />
         <main id="konten" className="flex-1">
            <Routes />
         </main>
         <SiteFooter />
         <FloatingWhatsapp />
      </div>
   );
}
