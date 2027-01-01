import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export default function SectionCard({
   total_cpl,
   cpl_tercapai,
   rerata_cpl,
   mk_diambil,
}: {
   total_cpl: number;
   cpl_tercapai: number;
   rerata_cpl: number;
   mk_diambil: number;
}) {
   const persentase_cpl = total_cpl > 0 ? Math.round((cpl_tercapai / total_cpl) * 100) : 0;

   return (
      <div className="row">
         <div className="col-12 col-md-3 col-lg-3 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs dark:*:data-[slot=card]:bg-card">
            <Card className="@container/card gap-0">
               <CardHeader>
                  <CardDescription>Total CPL</CardDescription>
                  <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{total_cpl}</CardTitle>
               </CardHeader>
               <CardFooter className="flex-col items-start gap-1.5 text-sm">
                  <div className="line-clamp-1 flex gap-2 font-medium">CPL yang dipetakan</div>
               </CardFooter>
            </Card>
         </div>
         <div className="col-12 col-md-3 col-lg-3 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs dark:*:data-[slot=card]:bg-card">
            <Card className="@container/card gap-0">
               <CardHeader>
                  <CardDescription>CPL Tercapai</CardDescription>
                  <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{cpl_tercapai}</CardTitle>
               </CardHeader>
               <CardFooter className="flex-col items-start gap-1.5 text-sm">
                  <div className="line-clamp-1 flex gap-2 font-medium">{persentase_cpl}% dari total CPL</div>
               </CardFooter>
            </Card>
         </div>
         <div className="col-12 col-md-3 col-lg-3 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs dark:*:data-[slot=card]:bg-card">
            <Card className="@container/card gap-0">
               <CardHeader>
                  <CardDescription>Rerata CPL</CardDescription>
                  <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{rerata_cpl.toFixed(2)}</CardTitle>
               </CardHeader>
               <CardFooter className="flex-col items-start gap-1.5 text-sm">
                  <div className="line-clamp-1 flex gap-2 font-medium">Rata-rata capaian mahasiswa</div>
               </CardFooter>
            </Card>
         </div>
         <div className="col-12 col-md-3 col-lg-3 *:data-[slot=card]:bg-linear-to-t *:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card *:data-[slot=card]:shadow-xs dark:*:data-[slot=card]:bg-card">
            <Card className="@container/card gap-0">
               <CardHeader>
                  <CardDescription>Mata Kuliah Diambil</CardDescription>
                  <CardTitle className="text-2xl font-semibold tabular-nums @[250px]/card:text-3xl">{mk_diambil}</CardTitle>
               </CardHeader>
               <CardFooter className="flex-col items-start gap-1.5 text-sm">
                  <div className="line-clamp-1 flex gap-2 font-medium">Dari 45 Mata Kuliah pemetaan CPL</div>
               </CardFooter>
            </Card>
         </div>
      </div>
   );
}
