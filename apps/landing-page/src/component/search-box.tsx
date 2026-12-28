import { Search } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

export default function SearchBox({
   searchQuery,
   setSearchQuery,
}: {
   searchQuery: string;
   setSearchQuery: Dispatch<SetStateAction<string>>;
}) {
   return (
      <div className="relative w-full md:w-72">
         <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
         <input
            type="text"
            placeholder="Cari modul akademik..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all shadow-sm"
         />
         {searchQuery && (
            <button
               onClick={() => setSearchQuery("")}
               className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 bg-slate-100 rounded-full px-1.5 py-0.5"
            >
               x
            </button>
         )}
      </div>
   );
}
