import { lazy, useMemo } from "react";
import { CheckCircle2, Clock3, ListTodo, PlayCircle } from "lucide-react";
import { endpoint, type CalendarStatus } from "./utils";
import CardDetail from "@/components/card-detail";
import { useGetQuery } from "@/hooks/use-get-query";
import type { KalenderAkademik } from "@/lib/types/kalender_akademik";
import { BoneSuspense, Skeleton } from "boneyard-js/react";

const SummaryCard = lazy(() => import("./component/summary-card"));
const ProgressCard = lazy(() => import("./component/progress"));
const CurrentAktivity = lazy(() => import("./component/current-aktivity"));
const Timeline = lazy(() => import("./component/timeline"));
const Legend = lazy(() => import("./component/legend"));

export default function Index() {
   const { results: content, isLoading } = useGetQuery<KalenderAkademik & { status: CalendarStatus }>({
      endpoint,
      usePagination: false,
   });

   const data = useMemo(() => (Array.isArray(content) ? content : []), [content]);

   const summary = useMemo(
      () => ({
         total: data.length,
         selesai: data.filter((item) => item.status === "SELESAI").length,
         berlangsung: data.filter((item) => item.status === "BERLANGSUNG").length,
         akanDatang: data.filter((item) => item.status === "AKAN_DATANG").length,
      }),
      [data],
   );

   return (
      <Skeleton loading={isLoading} name="portal_kegiatan_monitoring_kalender">
         <CardDetail title="Monitoring Kalender Akademik" fullRedirect={false}>
            <div className="space-y-6">
               <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <BoneSuspense name="portal_kegiatan_monitoring_kalender_summary_card_total_kegiatan">
                     <SummaryCard title="Total Kegiatan" value={summary.total} description="Seluruh agenda" icon={ListTodo} />
                  </BoneSuspense>
                  <BoneSuspense name="portal_kegiatan_monitoring_kalender_summary_card_berlangsung">
                     <SummaryCard
                        title="Berlangsung"
                        value={summary.berlangsung}
                        description="Sedang berjalan"
                        icon={PlayCircle}
                        className="border-blue-200 dark:border-blue-900"
                     />
                  </BoneSuspense>
                  <BoneSuspense name="portal_kegiatan_monitoring_kalender_summary_card_akan_datang">
                     <SummaryCard
                        title="Akan Datang"
                        value={summary.akanDatang}
                        description="Belum dimulai"
                        icon={Clock3}
                        className="border-amber-200 dark:border-amber-900"
                     />
                  </BoneSuspense>
                  <BoneSuspense name="portal_kegiatan_monitoring_kalender_summary_card_selesai">
                     <SummaryCard
                        title="Selesai"
                        value={summary.selesai}
                        description="Telah selesai"
                        icon={CheckCircle2}
                        className="border-emerald-200 dark:border-emerald-900"
                     />
                  </BoneSuspense>
               </div>

               <BoneSuspense name="portal_kegiatan_monitoring_kalender_progress_card">
                  <ProgressCard selesai={Number(summary.selesai)} total={Number(summary.total)} />
               </BoneSuspense>

               <BoneSuspense name="portal_kegiatan_monitoring_kalender_current_aktivity">
                  <CurrentAktivity data={data} />
               </BoneSuspense>

               <BoneSuspense name="portal_kegiatan_monitoring_kalender_timeline">
                  <Timeline total={Number(summary.total)} data={data} />
               </BoneSuspense>

               <BoneSuspense name="portal_kegiatan_monitoring_kalender_legend">
                  <Legend />
               </BoneSuspense>
            </div>
         </CardDetail>
      </Skeleton>
   );
}
