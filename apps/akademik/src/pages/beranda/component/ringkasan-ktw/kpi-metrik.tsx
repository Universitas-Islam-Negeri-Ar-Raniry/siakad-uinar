import { ArrowDown, ArrowUp, ClockFading, GraduationCap, Route, TriangleAlert } from "lucide-react";
import { semesterToYearText, type DetailContent, type FilterValues, type TingkatPendidikan } from "../../utils";
import { formatNumber } from "@/lib/utils";

export default function KPIMetrik({
   content,
   masaStudi,
   params,
}: {
   content: DetailContent;
   masaStudi: TingkatPendidikan;
   params: FilterValues;
}) {
   return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
         <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="flex justify-between items-start">
               <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rasio KTW Overall</p>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1" id="kpiKtwRate">
                     {content?.ktw_rate?.toFixed(2)}%
                  </h3>
               </div>
               <div className="bg-emerald-100 text-emerald-700 p-3 rounded-xl">
                  <GraduationCap className="text-xl" />
               </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs">
               <span className={`${content?.is_above_target_ktw ? "text-emerald-600" : "text-red-600"} font-medium flex items-center`}>
                  {content?.is_above_target_ktw ? <ArrowUp size={12} /> : <ArrowDown size={12} />} {content?.diff_target_ktw?.toFixed(2)}%
                  dari target ({content?.target_ktw}%)
               </span>
               <span className="text-slate-400">Target Universitas</span>
            </div>
         </div>

         <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="flex justify-between items-start">
               <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Rata-Rata Masa Studi</p>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1" id="kpiMasaStudi">
                     {semesterToYearText(Number(content?.rata_rata_masa_studi?.toFixed(0)))}{" "}
                     <span className="text-base font-medium text-slate-500">Tahun</span>
                  </h3>
               </div>
               <div className="bg-blue-100 text-blue-700 p-3 rounded-xl">
                  <ClockFading className="text-xl" />
               </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs">
               <span className="text-slate-600 font-medium">Setara ~{content?.rata_rata_masa_studi?.toFixed(0) ?? 0} Semester</span>
               <span className="text-slate-400">
                  {masaStudi[params.jenjang]?.jenjang} Normal = {masaStudi[params.jenjang]?.masa_studi} Semester
               </span>
            </div>
         </div>

         <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition">
            <div className="flex justify-between items-start">
               <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Mahasiswa On-Track</p>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1" id="kpiOnTrack">
                     {formatNumber(content?.lancar_sks)}{" "}
                     <span className="text-xs font-medium text-slate-500">
                        ({((content?.lancar_sks / content?.total_mahasiswa) * 100).toFixed(2)}%)
                     </span>
                  </h3>
               </div>
               <div className="bg-indigo-100 text-indigo-700 p-3 rounded-xl">
                  <Route className="text-xl" />
               </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs">
               <span className="text-emerald-600 font-medium">Lancar SKS</span>
               <span className="text-slate-400">
                  A, G, M, U {`->`} Sem 1-{masaStudi[params.jenjang]?.masa_studi}
               </span>
            </div>
         </div>

         <div className="bg-white rounded-xl p-5 border border-amber-200 bg-linear-to-br from-white to-amber-50/30 shadow-sm hover:shadow-md transition cursor-pointer">
            <div className="flex justify-between items-start">
               <div>
                  <p className="text-xs font-bold text-amber-700 uppercase tracking-wider">Berisiko Terlambat</p>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-amber-900 mt-1" id="kpiAtRisk">
                     {formatNumber(content?.resiko_terlambat_lulus)}{" "}
                     <span className="text-xs font-medium text-amber-700">
                        (
                        {(Number(content?.total_mahasiswa_aktif) > 0
                           ? (Number(content?.resiko_terlambat_lulus) / Number(content?.total_mahasiswa_aktif)) * 100
                           : 0
                        ).toFixed(2)}
                        %)
                     </span>
                  </h3>
               </div>
               <div className="bg-amber-100 text-amber-700 p-3 rounded-xl">
                  <TriangleAlert />
               </div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs">
               <span className="text-amber-800 font-semibold underline flex items-center">
                  Lihat Daftar Mahasiswa <i className="fa-solid fa-chevron-right ml-1 text-[10px]"></i>
               </span>
               <span className="bg-amber-200/60 text-amber-900 px-1.5 py-0.5 rounded text-[10px] font-bold">Butuh Intervensi</span>
            </div>
         </div>
      </div>
   );
}
