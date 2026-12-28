import type { Dispatch, SetStateAction } from "react";

export default function CategoryFilter({
   categories,
   setSelectedCategory,
   selectedCategory,
}: {
   categories: string[];
   setSelectedCategory: Dispatch<SetStateAction<string>>;
   selectedCategory: string;
}) {
   return (
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
         {categories.map((cat) => (
            <button
               key={cat}
               onClick={() => setSelectedCategory(cat)}
               className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  selectedCategory === cat
                     ? "bg-blue-600 text-white shadow-sm"
                     : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
               }`}
            >
               {cat === "All" ? "Semua Modul" : cat}
            </button>
         ))}
      </div>
   );
}
