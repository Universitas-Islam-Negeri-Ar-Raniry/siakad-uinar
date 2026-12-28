import { Link } from "react-router-dom";
import { site } from "@/lib/content/site";

export default function Logo() {
   return (
      <Link to="/" className="flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
         <img src={`${import.meta.env.BASE_URL}favicon.png`} alt="" aria-hidden className="size-9 shrink-0 object-contain" />
         <span className="flex flex-col leading-tight">
            <span className="text-sm font-semibold">{site.nama}</span>
            <span className="text-xs text-muted-foreground">{site.tagline}</span>
         </span>
      </Link>
   );
}
