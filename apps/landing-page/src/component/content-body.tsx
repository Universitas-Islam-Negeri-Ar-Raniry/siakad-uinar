import { lazy, useState } from "react";
import { BoneSuspense } from "boneyard-js/react";
import { modules } from "./module";
import { useAuth } from "@/middleware/use-auth";

const SearchBox = lazy(() => import("./search-box"));
const CategoryFilter = lazy(() => import("./category-filter"));
const GridLayout = lazy(() => import("./grid-layout"));

export default function ContentBody() {
   const [searchQuery, setSearchQuery] = useState("");
   const [selectedCategory, setSelectedCategory] = useState("All");
   const { profile } = useAuth();

   const allowedSlugs = new Set(profile?.pengguna_module_akses?.map((a) => a.module_slug).filter(Boolean) ?? []);
   const visibleModules = allowedSlugs.size ? modules.filter((m) => allowedSlugs.has(m.id)) : modules;

   const categories = ["All", "Akademik", "Keuangan", "Manajemen", "Layanan", "Sistem"];

   const filteredModules = visibleModules.filter((item) => {
      const matchesSearch =
         item.title.toLowerCase().includes(searchQuery.toLowerCase()) || item.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "All" || item.category === selectedCategory;
      return matchesSearch && matchesCategory;
   });

   return (
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 md:p-8">
         {/* Top Control Bar: Search & Category Filters */}
         <div className="mb-8 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-4 border-b border-slate-200">
               <div>
                  <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                     Daftar Modul
                     <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                        {filteredModules.length} Layanan
                     </span>
                  </h2>
                  <p className="text-sm text-slate-500 mt-1">Pilih modul atau layanan akademik terpadu yang Anda perlukan.</p>
               </div>

               <BoneSuspense name="main_container_component_search_box">
                  <SearchBox searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
               </BoneSuspense>
            </div>

            <BoneSuspense name="main_container_component_category_filter">
               <CategoryFilter categories={categories} setSelectedCategory={setSelectedCategory} selectedCategory={selectedCategory} />
            </BoneSuspense>
         </div>

         <BoneSuspense name="main_container_component_grid_layout">
            <GridLayout
               filteredModules={filteredModules}
               searchQuery={searchQuery}
               setSearchQuery={setSearchQuery}
               setSelectedCategory={setSelectedCategory}
            />
         </BoneSuspense>
      </main>
   );
}
