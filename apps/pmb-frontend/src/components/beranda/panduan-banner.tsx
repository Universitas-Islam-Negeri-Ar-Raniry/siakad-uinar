import { useState } from "react";
import { Link } from "react-router-dom";
import { BookOpenIcon, XIcon } from "lucide-react";
import PageContainer from "@/components/layout/page-container";

const STORAGE_KEY = "pmb-panduan-banner-closed";

function bacaTertutup(): boolean {
   try {
      return localStorage.getItem(STORAGE_KEY) === "1";
   } catch {
      return false;
   }
}

export default function PanduanBanner() {
   const [tertutup, setTertutup] = useState(bacaTertutup);
   if (tertutup) return null;

   const tutup = () => {
      setTertutup(true);
      try {
         localStorage.setItem(STORAGE_KEY, "1");
      } catch {
         // Penyimpanan tidak tersedia (mode privat): cukup tutup untuk sesi ini.
      }
   };

   return (
      <div className="bg-primary text-primary-foreground">
         <PageContainer className="flex items-center gap-3 py-2.5 text-sm">
            <BookOpenIcon className="size-4 shrink-0" aria-hidden />
            <p className="flex-1">
               Panduan singkat membantumu mendaftar dalam 5 langkah.{" "}
               <Link to="/panduan" className="font-semibold underline underline-offset-2">
                  Baca panduan
               </Link>
            </p>
            <button
               type="button"
               onClick={tutup}
               aria-label="Tutup banner panduan"
               className="rounded-md p-1 hover:bg-primary-foreground/15 focus-visible:outline-2 focus-visible:outline-primary-foreground"
            >
               <XIcon className="size-4" aria-hidden />
            </button>
         </PageContainer>
      </div>
   );
}
