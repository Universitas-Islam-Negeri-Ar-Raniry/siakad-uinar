import { Search } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

export default function EmptyState({
   setSearchQuery,
   setSelectedCategory,
   searchQuery,
}: {
   setSearchQuery: Dispatch<SetStateAction<string>>;
   setSelectedCategory: Dispatch<SetStateAction<string>>;
   searchQuery: string;
}) {
   return (
      <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300 p-8">
         <Search className="mx-auto h-12 w-12 text-slate-300 mb-3" />
         <h3 className="text-base font-semibold text-slate-800">Modul Tidak Ditemukan</h3>
         <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Tidak ada layanan yang sesuai dengan kata kunci "{searchQuery}". Coba ubah pencarian atau filter kategori.
         </p>
         <button
            onClick={() => {
               setSearchQuery("");
               setSelectedCategory("All");
            }}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition"
         >
            Reset Filter
         </button>
      </div>
   );
}
