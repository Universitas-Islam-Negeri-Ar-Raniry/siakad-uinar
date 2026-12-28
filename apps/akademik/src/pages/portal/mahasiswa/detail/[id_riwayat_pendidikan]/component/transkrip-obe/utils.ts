import type { ManajemenCpl } from "@/lib/types/manajemen_cpl";

export interface ResponseTranskripOBE extends ManajemenCpl {
   rerata: number;
   mk_diambil: number;
   mk_pemetaan: number;
   capaian: number;
   total_nilai: number;
}

export const hitungCPLTercapai = (results: ResponseTranskripOBE[]) => {
   let cpl_tercapai = 0;

   for (const row of results) {
      if (row.mk_diambil > 0 && row.rerata >= row.target) {
         if (row.rerata > 0) {
            cpl_tercapai += 1;
         }
      }
   }

   return cpl_tercapai;
};
