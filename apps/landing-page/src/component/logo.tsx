import { School } from "lucide-react";

export default function Logo() {
   return (
      <div className="flex items-center gap-4 text-center md:text-left">
         <div className="w-12 h-12 rounded-xl bg-white/10 backdrop-blur border border-white/20 flex items-center justify-center shadow-inner shrink-0">
            <School className="w-7 h-7 text-emerald-400" />
         </div>
         <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-blue-200 block">Sistem Informasi Akademik</span>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">UIN AR-RANIRY BANDA ACEH</h1>
         </div>
      </div>
   );
}
