import { ChevronRight } from "lucide-react";
import EmptyState from "./empty-state";
import type { Dispatch, SetStateAction } from "react";
import type { Module } from "./module";

export default function GridLayout({
   searchQuery,
   setSearchQuery,
   setSelectedCategory,
   filteredModules,
}: {
   searchQuery: string;
   setSearchQuery: Dispatch<SetStateAction<string>>;
   setSelectedCategory: Dispatch<SetStateAction<string>>;
   filteredModules: Module[];
}) {
   const handleModuleClick = (moduleName: string) => {
      if (moduleName) {
         window.open(moduleName, "_parent");
      }
   };

   return filteredModules.length > 0 ? (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 max-h-[70vh] overflow-y-auto pr-2">
         {filteredModules.map((item) => {
            const IconComponent = item.icon;

            return (
               <div
                  key={item.id}
                  onClick={() => handleModuleClick(`${item.path}/${item.id}`)}
                  className="group relative bg-white rounded-xl border border-slate-200 hover:border-blue-300 p-5 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between overflow-hidden"
               >
                  {/* Top Accent Line on Hover */}
                  <div className="absolute top-0 left-0 right-0 h-1 bg-linear-to-r from-blue-500 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div>
                     {/* Card Header: Icon & Badge */}
                     <div className="flex items-start justify-between gap-3 mb-4">
                        <div className={`p-3 rounded-xl text-white ${item.iconBg} shadow-sm transition-transform group-hover:scale-105`}>
                           <IconComponent size={26} strokeWidth={2} />
                        </div>
                        {item.badge && (
                           <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 border border-slate-200">
                              {item.badge}
                           </span>
                        )}
                     </div>

                     {/* Card Info */}
                     <h3 className="font-semibold text-slate-800 text-base group-hover:text-blue-600 transition-colors flex items-center gap-1.5">
                        {item.title}
                     </h3>
                     <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{item.description}</p>
                  </div>

                  {/* Card Footer: Category Tag & Arrow */}
                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                     <span className="font-medium text-slate-400 group-hover:text-slate-500">{item.category}</span>
                     <span className="inline-flex items-center text-blue-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity gap-0.5">
                        Buka
                        <ChevronRight size={14} />
                     </span>
                  </div>
               </div>
            );
         })}
      </div>
   ) : (
      <EmptyState setSearchQuery={setSearchQuery} setSelectedCategory={setSelectedCategory} searchQuery={searchQuery} />
   );
}
