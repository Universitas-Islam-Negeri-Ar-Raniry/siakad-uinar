import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { useGetQueryDetail } from "@/hooks/use-get-query-detail";
import { cn } from "@/lib/utils";
import { Skeleton } from "boneyard-js/react";
import { Inbox, RotateCw, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { endpoint, queryLingkup, type FilterLingkup, type NamaTab } from "../utils";

type Props<T> = {
   tab: NamaTab;
   filter: FilterLingkup;
   fixture: T;
   /** Param query tambahan khusus tab (mis. `id_provinsi`); nilai kosong tidak dikirim. */
   extraParams?: Record<string, string>;
   /** `sebagaiFixture` true saat yang dirender adalah fixture skeleton (bukan data asli). */
   children: (data: T, sebagaiFixture?: boolean) => ReactNode;
};

export function TabPanel<T extends object>({ tab, filter, fixture, extraParams, children }: Readonly<Props<T>>) {
   const { content, isLoading, isFetching, error, refetch } = useGetQueryDetail<T | null>({
      endpoint: `${endpoint}/${tab}`,
      params: { ...queryLingkup(filter), ...Object.fromEntries(Object.entries(extraParams ?? {}).filter(([, value]) => value)) },
      forceEnable: true,
   });

   if (error) {
      return (
         <Empty className="border">
            <EmptyHeader>
               <EmptyMedia variant="icon">
                  <TriangleAlert />
               </EmptyMedia>
               <EmptyTitle>Data gagal dimuat</EmptyTitle>
               <EmptyDescription>Periksa koneksi lalu coba lagi.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
               <Button variant="outline" onClick={() => void refetch()}>
                  <RotateCw /> Coba lagi
               </Button>
            </EmptyContent>
         </Empty>
      );
   }

   // Hook mengubah `data: null` menjadi `{}`, jadi objek kosong juga berarti tidak ada data.
   const data = content && Object.keys(content).length > 0 ? content : null;

   return (
      <Skeleton loading={isLoading} name={`beranda_${tab}`} select="viewport" fixture={<div>{children(fixture, true)}</div>}>
         {data ? (
            <div className={cn("transition-opacity", isFetching && "opacity-60")} aria-busy={isFetching}>
               {children(data)}
            </div>
         ) : (
            <Empty className="border">
               <EmptyHeader>
                  <EmptyMedia variant="icon">
                     <Inbox />
                  </EmptyMedia>
                  <EmptyTitle>Belum ada data</EmptyTitle>
                  <EmptyDescription>Tidak ada periode atau pendaftar pada lingkup yang dipilih.</EmptyDescription>
               </EmptyHeader>
            </Empty>
         )}
      </Skeleton>
   );
}
