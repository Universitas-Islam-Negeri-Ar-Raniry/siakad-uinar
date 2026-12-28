import { formatNumber } from "@/lib/utils";
import { statusSemesterIcon, type ContentOptions, type DetailResponse } from "../utils";
import _ from "lodash";

export default function SectionCard({ content, contentOptions }: { content: DetailResponse; contentOptions: ContentOptions }) {
   const group = _.keyBy(content.section, "id_status_mahasiswa");

   return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mt-4">
         {contentOptions?.status_mahasiswa?.map((item) => {
            const Icon = statusSemesterIcon[item.id];

            return (
               <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition" key={item.id}>
                  <div className="flex justify-between items-start">
                     <div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{item.nama}</p>
                        <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                           {formatNumber(group?.[item.id]?._count?._all)}
                        </h3>
                     </div>
                     <div className="text-emerald-700 p-3 rounded-xl">
                        <Icon className="text-xl" />
                     </div>
                  </div>
               </div>
            );
         })}
      </div>
   );
}
