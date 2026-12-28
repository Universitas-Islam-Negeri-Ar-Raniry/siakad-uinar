import { CheckCircle2, Clock3, PlayCircle, type ListTodo } from "lucide-react";

export const endpoint = "/portal/kegiatan/monitoring-kalender";

export type SummaryCardProps = {
   title: string;
   value: number;
   description: string;
   icon: typeof ListTodo;
   className?: string;
};

export type CalendarStatus = "SELESAI" | "BERLANGSUNG" | "AKAN_DATANG";

export const statusConfig: Record<
   CalendarStatus,
   {
      label: string;
      icon: typeof CheckCircle2;
      className: string;
   }
> = {
   SELESAI: {
      label: "Selesai",
      icon: CheckCircle2,
      className: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-400",
   },
   BERLANGSUNG: {
      label: "Berlangsung",
      icon: PlayCircle,
      className: "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-400",
   },
   AKAN_DATANG: {
      label: "Akan Datang",
      icon: Clock3,
      className: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-400",
   },
};

export const getDuration = (startDate: string | Date, endDate: string | Date) => {
   const start = new Date(startDate);
   const end = new Date(endDate);

   return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
};
